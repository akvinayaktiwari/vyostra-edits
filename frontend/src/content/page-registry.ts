// The one list of public pages. The router, prerender, sitemap, llms.txt and the CloudFront
// allow-list all read it, so a page added here is rendered, listed and served everywhere at once.

import type { LandingPage, PageEntry } from '../types/seo'
import { PRIVACY, REFUND, TERMS } from './legal-content'
import type { LegalDoc } from './legal-content'
import { PRICING_PAGE, PRODUCT_PAGES } from './product-pages'
import { SKILLS_HUB, SKILL_PAGES } from './skill-pages'
import { USE_CASES_HUB, USE_CASE_PAGES } from './use-case-pages'

export const HOME_PAGE: PageEntry = {
  path: '/',
  title: 'Vyostra Edits: the AI editor for Reels, Shorts and TikTok',
  description: 'Add Vyostra Edits to Claude or ChatGPT. Drop in a raw clip, get back a finished short with cuts, captions, motion graphics and sound, made on your computer.',
  updatedAt: '2026-12-11',
  group: 'Home',
  summary: 'Product overview: what it does, styles, before and after, pricing, install and FAQ.',
}

export const DOCS_PAGE: PageEntry = {
  path: '/docs/',
  title: 'Docs: add Vyostra Edits to Claude or Codex',
  description: 'Install the Vyostra Edits MCP on macOS or Windows, connect Claude Code, Claude Desktop or Codex, make your first short and fix common problems.',
  updatedAt: '2026-12-11',
  group: 'Docs',
  summary: 'Install commands, connecting your AI app, a first edit and troubleshooting.',
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** "8 December 2026" -> "2026-12-08". */
export function isoFromLongDate(text: string): string {
  const [day, month, year] = text.split(' ')
  const monthIndex = MONTHS.indexOf(month ?? '')
  if (!day || !year || monthIndex < 0) throw new Error(`Unrecognised date "${text}" in legal-content.ts`)
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${day.padStart(2, '0')}`
}

function legalEntry(doc: LegalDoc, path: string, description: string): PageEntry {
  return { path, title: doc.title, description, updatedAt: isoFromLongDate(doc.updated), group: 'Legal', summary: `${doc.title}.` }
}

export const LEGAL_PAGES: ReadonlyArray<{ entry: PageEntry; doc: LegalDoc }> = [
  { entry: legalEntry(TERMS, '/terms/', 'The terms for buying and using Vyostra Edits, the AI video editor MCP for Claude and ChatGPT.'), doc: TERMS },
  { entry: legalEntry(PRIVACY, '/privacy/', 'What Vyostra Edits collects, what it does not (your videos stay on your computer), and who it shares data with.'), doc: PRIVACY },
  { entry: legalEntry(REFUND, '/refund/', 'The Vyostra Edits refund policy: when we fix or refund a purchase, and what to check before you buy.'), doc: REFUND },
]

/** Content pages rendered by LandingPageView. */
export const LANDING_PAGES: readonly LandingPage[] = [...PRODUCT_PAGES, PRICING_PAGE, SKILLS_HUB, ...SKILL_PAGES, USE_CASES_HUB, ...USE_CASE_PAGES]

/** Every indexable, prerendered page, in sitemap order. */
export const PUBLIC_PAGES: readonly PageEntry[] = [HOME_PAGE, ...LANDING_PAGES, DOCS_PAGE, ...LEGAL_PAGES.map((p) => p.entry)]

/** Routes rendered only in the browser from app-shell.html, and kept out of search. */
export const CLIENT_ONLY_ROUTES: readonly string[] = ['/account', '/approve', '/download']

export function pageByPath(path: string): PageEntry | undefined {
  return PUBLIC_PAGES.find((page) => page.path === path)
}

export function landingByPath(path: string): LandingPage | undefined {
  return LANDING_PAGES.find((page) => page.path === path)
}
