import { readFileSync } from 'node:fs'
import path from 'node:path'
import { runInNewContext } from 'node:vm'
import { describe, expect, it } from 'vitest'
import { CLIENT_ONLY_ROUTES, PUBLIC_PAGES } from '../content/page-registry'
import { buildLlmsFullTxt, buildLlmsTxt, buildRobotsTxt, buildSitemapXml, prerenderedPrefixes } from './crawl-files'
import { absoluteUrl } from './site'

const TEMPLATE = readFileSync(path.resolve(__dirname, '../../../deploy/cloudfront/site-router.template.js'), 'utf-8')

type RouterResult = { uri?: string; statusCode?: number; headers?: Record<string, { value: string }> }
type Handler = (event: unknown) => RouterResult

/** The CloudFront function exactly as prerender.mjs generates it, run in a sandbox. */
function loadRouter(): Handler {
  const source = TEMPLATE.replace('__PRERENDERED_PREFIXES__', JSON.stringify(prerenderedPrefixes())).replace('__CLIENT_ONLY_ROUTES__', JSON.stringify(CLIENT_ONLY_ROUTES))
  const sandbox: { handler?: Handler } = {}
  runInNewContext(`${source}\nthis.handler = handler`, sandbox)
  if (!sandbox.handler) throw new Error('handler not defined')
  return sandbox.handler
}

function request(uri: string, querystring: Record<string, { value: string }> = {}): RouterResult {
  return loadRouter()({ context: { eventType: 'viewer-request' }, request: { uri, querystring, headers: {} } })
}

describe('CloudFront site router', () => {
  it('serves prerendered pages at their slash form', () => {
    expect(request('/').uri).toBe('/index.html')
    expect(request('/docs/').uri).toBe('/docs/index.html')
    expect(request('/skills/amber/').uri).toBe('/skills/amber/index.html')
  })

  it('301s the bare form to the slash form, keeping the query', () => {
    const result = request('/docs', { utm_source: { value: 'facebook' } })
    expect(result.statusCode).toBe(301)
    expect(result.headers?.location?.value).toBe('/docs/?utm_source=facebook')
  })

  it('serves files as-is and client-only routes from the app shell', () => {
    expect(request('/install-mcp.sh').uri).toBe('/install-mcp.sh')
    expect(request('/robots.txt').uri).toBe('/robots.txt')
    expect(request('/account').uri).toBe('/app-shell.html')
    expect(request('/approve').uri).toBe('/app-shell.html')
  })

  it('sends unknown paths to the 404 page', () => {
    expect(request('/nope').uri).toBe('/404.html')
    expect(request('/nope/').uri).toBe('/404.html')
  })

  it('turns the 404 page into a real 404 status', () => {
    const response = { statusCode: 200, headers: { 'x-amz-meta-status': { value: '404' } } }
    const result = loadRouter()({ context: { eventType: 'viewer-response' }, response })
    expect(result.statusCode).toBe(404)
    expect(result.headers?.['x-amz-meta-status']).toBeUndefined()
  })

  it('fits the 10 KB CloudFront Functions limit', () => {
    expect(Buffer.byteLength(TEMPLATE) + JSON.stringify(prerenderedPrefixes()).length).toBeLessThan(10 * 1024)
  })
})

describe('crawl files', () => {
  it('lists every public page once in the sitemap, in slash form', () => {
    const sitemap = buildSitemapXml()
    expect(sitemap.match(/<loc>/g)?.length).toBe(PUBLIC_PAGES.length)
    for (const page of PUBLIC_PAGES) expect(sitemap).toContain(`<loc>${absoluteUrl(page.path)}</loc>`)
    expect(sitemap).not.toContain('/account')
  })

  it('points robots.txt at the sitemap, blocks the API and lets AI crawlers in', () => {
    const robots = buildRobotsTxt()
    expect(robots).toContain(`Sitemap: ${absoluteUrl('/sitemap.xml')}`)
    expect(robots).toContain('Disallow: /api/')
    expect(robots).toContain('User-agent: ClaudeBot')
    expect(robots).toContain('User-agent: GPTBot')
  })

  it('links every public page from llms.txt and carries page text in llms-full.txt', () => {
    const llms = buildLlmsTxt()
    for (const page of PUBLIC_PAGES.filter((p) => p.path !== '/')) expect(llms).toContain(absoluteUrl(page.path))
    expect(buildLlmsFullTxt()).toContain('What is an MCP, and why does Claude need one?')
  })
})
