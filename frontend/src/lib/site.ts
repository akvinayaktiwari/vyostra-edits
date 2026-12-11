// The public origin and brand, shared by page meta, JSON-LD, the sitemap and llms.txt.

/** Public origin without a trailing slash, from VITE_SITE_URL (set in .env.production). */
export const SITE_URL: string = (import.meta.env.VITE_SITE_URL ?? '').replace(/\/+$/, '')

export const SITE_NAME = 'Vyostra Edits'

/** The same one-line description everywhere: site, JSON-LD, llms.txt, listings. */
export const SITE_TAGLINE = 'An MCP for Claude and ChatGPT that turns raw clips into finished short-form videos, on your own computer.'

/** Appended to every page title. */
export const TITLE_SUFFIX = ' · Vyostra Edits'

/** Search results cut titles and descriptions beyond these lengths. */
export const MAX_TITLE_LENGTH = 60
export const MAX_DESCRIPTION_LENGTH = 160

/** "/docs/" -> "https://edits.vyostra.com/docs/". */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path}`
}

/** "Pricing" -> "Pricing · Vyostra Edits"; the home page passes its full title through unchanged. */
export function documentTitle(title: string): string {
  return title.includes(SITE_NAME) ? title : `${title}${TITLE_SUFFIX}`
}
