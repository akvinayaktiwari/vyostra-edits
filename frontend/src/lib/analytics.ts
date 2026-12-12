/**
 * Google Analytics 4, ported from vyostra.com (RigaChat frontend/src/lib/analytics.ts).
 *
 *  - An unset VITE_GA_MEASUREMENT_ID is a clean no-op, so analytics can never break a build or deploy.
 *  - The tag loads from code, not index.html, because index.html is the prerender template: a tag there
 *    would ship in app-shell.html too, with no way to skip /account or /approve.
 *  - trackPageView() is the only thing that reports a view. Google's tag also sends its own page_view the
 *    moment its script starts, even with `send_page_view: false` (checked 2026-12-12), so the tag is held
 *    off with Google's `ga-disable-<id>` switch until it has started. Our events wait in `pending` meanwhile.
 *  - The tag is never loaded on untracked paths: its automatic hits would include the approval code.
 *  - Consent Mode v2 defaults mirror vyostra.com: first-party analytics on, every ad signal denied.
 *    GA4 is not used for ads (Meta Pixel is), so no ad storage is needed.
 */

type GtagCommand =
  | ['js', Date]
  | ['config', string, Record<string, unknown>]
  | ['event', string, Record<string, unknown>]
  | ['consent', 'default' | 'update', Record<string, string>]

interface GtagWindow extends Window {
  /** Entries must be `arguments` objects, not arrays: gtag.js silently ignores plain arrays. */
  dataLayer?: IArguments[]
  gtag?: (...args: GtagCommand) => void
}

export const MEASUREMENT_ID: string = (import.meta.env.VITE_GA_MEASUREMENT_ID ?? '').trim()

/** Never tracked: device approval codes, account data and the API. */
const UNTRACKED_PREFIXES: readonly string[] = ['/approve', '/account', '/api']

export function isTrackedPath(pathname: string): boolean {
  return !UNTRACKED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
}

export function isAnalyticsEnabled(): boolean {
  return MEASUREMENT_ID !== '' && !import.meta.env.DEV && typeof window !== 'undefined'
}

function installGtag(w: GtagWindow): (...args: GtagCommand) => void {
  w.dataLayer = w.dataLayer ?? []
  // Must read `arguments` (see the dataLayer note above), hence a function expression, not an arrow.
  const gtag: (...args: GtagCommand) => void = function (): void {
    w.dataLayer?.push(arguments)
  }
  w.gtag = gtag
  return gtag
}

type EventCommand = Extract<GtagCommand, ['event', ...unknown[]]>

/** Long enough for the tag to finish starting after `load`; releasing inside `load` itself is too early. */
export const RELEASE_DELAY_MS = 100

let released = false
let pending: EventCommand[] = []

function setTagDisabled(disabled: boolean): void {
  Reflect.set(window, `ga-disable-${MEASUREMENT_ID}`, disabled)
}

function sendEvent(name: string, params: Record<string, unknown>): void {
  if (released) (window as GtagWindow).gtag?.('event', name, params)
  else pending.push(['event', name, params])
}

/** The tag has started: let it send, and hand over the events that waited. */
function releaseTag(): void {
  released = true
  setTagDisabled(!isTrackedPath(window.location.pathname))
  const waiting = pending
  pending = []
  waiting.forEach((command) => (window as GtagWindow).gtag?.(...command))
}

function loadTag(): void {
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(MEASUREMENT_ID)}`
  script.onload = () => window.setTimeout(releaseTag, RELEASE_DELAY_MS)
  document.head.appendChild(script)
}

/** Loads gtag.js once, on the first tracked page, and keeps it silent on untracked ones. Call on every route change. */
export function initAnalytics(pathname: string): void {
  if (!isAnalyticsEnabled()) return
  setTagDisabled(!released || !isTrackedPath(pathname))
  const w = window as GtagWindow
  if (w.gtag || !isTrackedPath(pathname)) return
  const gtag = installGtag(w)
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' })
  gtag('js', new Date())
  gtag('config', MEASUREMENT_ID, { send_page_view: false })
  loadTag()
}

/** GA4 can't report on nested values, except the documented `items` array for ecommerce events. */
export type EventParams = Record<string, string | number | boolean | ReadonlyArray<Record<string, string | number>>>

export function contentGroupFor(pathname: string): string {
  if (pathname === '/') return 'Home'
  const groups: ReadonlyArray<readonly [string, string]> = [
    ['Skills', '/skills'], ['Use cases', '/use-cases'], ['Docs', '/docs'], ['Pricing', '/pricing'], ['Download', '/download'],
    ['Legal', '/terms'], ['Legal', '/privacy'], ['Legal', '/refund'],
  ]
  const match = groups.find(([, prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`))
  return match ? match[0] : 'Product'
}

/**
 * page_location keeps only the UTM tags from the query string: GA4 reads campaign attribution from them,
 * and everything else there (OAuth, approval codes) must not leave the browser.
 */
export function trackPageView(pathname: string, search: string, title: string): void {
  if (!isAnalyticsEnabled() || !isTrackedPath(pathname)) return
  sendEvent('page_view', {
    page_path: pathname,
    page_location: `${window.location.origin}${pathname}${utmQuery(search)}`,
    page_title: title,
    content_group: contentGroupFor(pathname),
  })
}

export function trackEvent(name: string, params: EventParams = {}): void {
  if (!isAnalyticsEnabled() || !isTrackedPath(window.location.pathname)) return
  sendEvent(name, params)
}

// ---- UTM attribution: kept for the session so a later purchase is credited to the ad that brought the visitor.

const UTM_KEYS: readonly string[] = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']
const UTM_STORAGE_KEY = 'vyostra-edits-utm'

/** GA4's own names for the campaign fields. */
const GA_CAMPAIGN_FIELD: Readonly<Record<string, string>> = {
  utm_source: 'campaign_source', utm_medium: 'campaign_medium', utm_campaign: 'campaign_name', utm_content: 'campaign_content', utm_term: 'campaign_term',
}

/** "?utm_source=facebook&code=123" -> "?utm_source=facebook"; "" when there are none. */
export function utmQuery(search: string): string {
  const params = new URLSearchParams(search)
  const kept = new URLSearchParams(UTM_KEYS.filter((key) => params.get(key)).map((key) => [key, params.get(key) ?? '']))
  const query = kept.toString()
  return query ? `?${query}` : ''
}

/** Reads UTM params from the landing URL into sessionStorage. Call once on load. */
export function captureUtm(search: string): void {
  const params = new URLSearchParams(search)
  const found = UTM_KEYS.filter((key) => params.get(key)).map((key) => [key, params.get(key) ?? ''] as const)
  if (found.length === 0) return
  try {
    window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(Object.fromEntries(found)))
  } catch (error) {
    console.warn('[analytics] could not store UTM params', error)
  }
}

/** The session's landing UTM params under GA4's campaign field names, for conversion events. */
export function campaignParams(): Record<string, string> {
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY)
    const utm = raw ? (JSON.parse(raw) as Record<string, string>) : {}
    return Object.fromEntries(Object.entries(utm).filter(([key]) => GA_CAMPAIGN_FIELD[key]).map(([key, value]) => [GA_CAMPAIGN_FIELD[key] ?? key, value]))
  } catch (error) {
    console.warn('[analytics] could not read UTM params', error)
    return {}
  }
}
