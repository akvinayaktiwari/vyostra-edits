// SSR entry used only at build time by scripts/prerender.mjs. Renders the same <App /> tree as main.tsx,
// because the browser hydrates this markup and a different tree would be thrown away and re-rendered.

import { Writable } from 'node:stream'
import { renderToPipeableStream } from 'react-dom/server'
import { HelmetProvider } from 'react-helmet-async'
import type { HelmetServerState } from 'react-helmet-async'
import { StaticRouter } from 'react-router-dom/server'
import { App } from './src/app'
import { CLIENT_ONLY_ROUTES, PUBLIC_PAGES } from './src/content/page-registry'
import { buildLlmsFullTxt, buildLlmsTxt, buildRobotsTxt, buildSitemapXml, prerenderedPrefixes } from './src/lib/crawl-files'
import { SITE_URL } from './src/lib/site'

export { CLIENT_ONLY_ROUTES, SITE_URL, prerenderedPrefixes }

/** Matches no route, so it renders the NotFound page into dist/404.html. */
export const NOT_FOUND_RENDER_PATH = '/__not-found__'

// react-helmet-async picks its server dispatcher off this flag; without it head tags never reach the context.
HelmetProvider.canUseDOM = false

export interface RenderedRoute {
  html: string
  head: string
}

/** react-dom's stream writer can pad chunk boundaries with NUL bytes; HTML never contains one. */
function stripStreamPadding(html: string): string {
  return html.replaceAll('\0', '')
}

function renderToString(url: string, helmetContext: { helmet?: HelmetServerState | null }): Promise<string> {
  const app = (
    <HelmetProvider context={helmetContext}>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </HelmetProvider>
  )
  return new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = []
    const sink = new Writable({ write(chunk, _encoding, callback) { chunks.push(Buffer.from(chunk)); callback() } })
    sink.on('finish', () => resolve(stripStreamPadding(Buffer.concat(chunks).toString('utf8'))))
    sink.on('error', reject)
    const { pipe } = renderToPipeableStream(app, {
      onAllReady() { pipe(sink) },
      onError(error) { reject(error instanceof Error ? error : new Error(String(error))) },
    })
  })
}

export async function renderRoute(url: string): Promise<RenderedRoute> {
  const helmetContext: { helmet?: HelmetServerState | null } = {}
  const html = await renderToString(url, helmetContext)
  const helmet = helmetContext.helmet
  const head = helmet ? [helmet.title.toString(), helmet.meta.toString(), helmet.link.toString(), helmet.script.toString()].filter(Boolean).join('\n    ') : ''
  return { html, head }
}

export function getRoutes(): string[] {
  return PUBLIC_PAGES.map((page) => page.path)
}

export function getCrawlFiles(): Record<string, string> {
  return { 'robots.txt': buildRobotsTxt(), 'sitemap.xml': buildSitemapXml(), 'llms.txt': buildLlmsTxt(), 'llms-full.txt': buildLlmsFullTxt() }
}
