/**
 * Build-time prerender. Runs after `vite build`.
 *
 * Builds an SSR bundle of prerender-entry.tsx and writes every public page as real static HTML, so
 * crawlers, AI assistants and link previews read the content instead of an empty <div id="root">.
 * The browser bundle then hydrates it.
 *
 * Emits into dist/:
 *   index.html (the home page), <path>/index.html for every other public page,
 *   app-shell.html (the empty SPA shell for /account, /approve, /download),
 *   404.html, robots.txt, sitemap.xml, llms.txt, llms-full.txt
 * and dist-edge/site-router.js, the CloudFront function with this build's route list.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(root, 'dist')
const edgeDir = path.join(root, 'dist-edge')
const ssrOutDir = path.join(root, '.prerender-ssr')
const routerTemplate = path.join(root, '..', 'deploy', 'cloudfront', 'site-router.template.js')

/** Injects rendered markup and head tags into the built index.html shell, replacing its default title and description. */
function composePage(template, { html, head }) {
  let page = template
  if (/<title[\s>]/i.test(head)) page = page.replace(/[ \t]*<title>[\s\S]*?<\/title>\r?\n?/i, '')
  if (/<meta[^>]+name="description"/i.test(head)) page = page.replace(/[ \t]*<meta\s+name="description"[\s\S]*?\/>\r?\n?/i, '')
  page = page.replace('</head>', `  ${head}\n  </head>`)
  if (html.includes('\0')) throw new Error('Prerendered markup contains a NUL byte.')
  const rootDiv = '<div id="root"></div>'
  if (!page.includes(rootDiv)) throw new Error('Could not find <div id="root"></div> in dist/index.html.')
  return page.replace(rootDiv, `<div id="root">${html}</div>`)
}

/** Internal links to prerendered pages must use the slash form; the bare form only 301s. */
function slashlessLinks(pages, prefixes) {
  const found = []
  for (const { route, html } of pages) {
    for (const match of html.matchAll(/href="(\/[^"#?]*)/g)) {
      if (prefixes.includes(match[1])) found.push(`${route}: href="${match[1]}"`)
    }
  }
  return found
}

function assertPublicOrigin(siteUrl) {
  if (!siteUrl.startsWith('https://')) throw new Error(`VITE_SITE_URL is "${siteUrl}"; canonical URLs need the live https origin.`)
}

async function buildSsrEntry() {
  await build({
    root,
    logLevel: 'warn',
    build: { ssr: path.join(root, 'prerender-entry.tsx'), outDir: ssrOutDir, emptyOutDir: true, rollupOptions: { output: { entryFileNames: 'prerender-entry.mjs' } } },
  })
  return import(pathToFileURL(path.join(ssrOutDir, 'prerender-entry.mjs')).href)
}

async function writeRoutes(entry, template) {
  const pages = []
  for (const route of entry.getRoutes()) {
    const page = composePage(template, await entry.renderRoute(route))
    const outDir = path.join(distDir, route)
    await mkdir(outDir, { recursive: true })
    await writeFile(path.join(outDir, 'index.html'), page, 'utf-8')
    pages.push({ route, html: page })
    console.log(`[prerender] ${route} (${(Buffer.byteLength(page) / 1024).toFixed(1)} kB)`)
  }
  return pages
}

async function writeEdgeFunction(entry) {
  const source = (await readFile(routerTemplate, 'utf-8'))
    .replace('__PRERENDERED_PREFIXES__', JSON.stringify(entry.prerenderedPrefixes()))
    .replace('__CLIENT_ONLY_ROUTES__', JSON.stringify(entry.CLIENT_ONLY_ROUTES))
  if (Buffer.byteLength(source) > 10 * 1024) throw new Error('site-router.js is over the 10 KB CloudFront Functions limit.')
  await mkdir(edgeDir, { recursive: true })
  await writeFile(path.join(edgeDir, 'site-router.js'), source, 'utf-8')
  console.log('[prerender] dist-edge/site-router.js')
}

async function main() {
  const template = await readFile(path.join(distDir, 'index.html'), 'utf-8')
  await writeFile(path.join(distDir, 'app-shell.html'), template, 'utf-8')
  const entry = await buildSsrEntry()
  assertPublicOrigin(entry.SITE_URL)
  await writeFile(path.join(distDir, '404.html'), composePage(template, await entry.renderRoute(entry.NOT_FOUND_RENDER_PATH)), 'utf-8')
  for (const [name, contents] of Object.entries(entry.getCrawlFiles())) await writeFile(path.join(distDir, name), contents, 'utf-8')
  const pages = await writeRoutes(entry, template)
  const bad = slashlessLinks(pages, entry.prerenderedPrefixes())
  if (bad.length > 0) throw new Error(`Internal links without the trailing slash:\n  ${bad.join('\n  ')}`)
  await writeEdgeFunction(entry)
  await rm(ssrOutDir, { recursive: true, force: true })
  console.log(`[prerender] done: ${pages.length} pages`)
}

main().catch((error) => {
  console.error('[prerender] failed:', error)
  process.exit(1)
})
