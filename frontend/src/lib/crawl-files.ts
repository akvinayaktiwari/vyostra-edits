// robots.txt, sitemap.xml, llms.txt and llms-full.txt, generated at build from the page registry and content.

import { CLIENT_ONLY_ROUTES, LANDING_PAGES, PUBLIC_PAGES } from '../content/page-registry'
import { FAQ, INSTALL_COMMANDS, SKILL_HIGHLIGHTS, SUPPORT_EMAIL } from '../content/site-content'
import type { ContentGroup, LandingPage, PageEntry } from '../types/seo'
import { LIFETIME_FULL_PRICE, LAUNCH_LADDER, MONTHLY_PRICE, YEARLY_PRICE } from './pricing'
import { SITE_NAME, SITE_TAGLINE, absoluteUrl } from './site'

/** AI search and assistant crawlers, allowed on purpose so answer engines can read and cite the site. */
const AI_CRAWLERS: readonly string[] = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'Bingbot',
]

export function buildRobotsTxt(): string {
  const disallowApp = CLIENT_ONLY_ROUTES.map((route) => `Disallow: ${route}`)
  return [
    'User-agent: *', 'Disallow: /api/', ...disallowApp, '',
    '# AI search and assistants: allowed on purpose (AEO/GEO)',
    ...AI_CRAWLERS.map((agent) => `User-agent: ${agent}`), 'Allow: /', 'Disallow: /api/', ...disallowApp, '',
    `Sitemap: ${absoluteUrl('/sitemap.xml')}`, '',
  ].join('\n')
}

function escapeXml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function buildSitemapXml(): string {
  const urls = PUBLIC_PAGES.map((page) => `  <url>\n    <loc>${escapeXml(absoluteUrl(page.path))}</loc>\n    <lastmod>${page.updatedAt}</lastmod>\n  </url>`)
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}

const LLMS_GROUPS: ReadonlyArray<{ heading: string; group: ContentGroup }> = [
  { heading: 'Product', group: 'Product' }, { heading: 'Pricing', group: 'Pricing' }, { heading: 'Docs', group: 'Docs' },
  { heading: 'Use cases', group: 'Use cases' }, { heading: 'Skills and styles', group: 'Skills' }, { heading: 'Legal', group: 'Legal' },
]

function linkLine(page: PageEntry): string {
  return `- [${page.title}](${absoluteUrl(page.path)}): ${page.summary}`
}

function pricingLine(): string {
  const tiers = LAUNCH_LADDER.map((step) => `$${step.price} (${step.label.toLowerCase()})`).join(', ')
  return `Monthly $${MONTHLY_PRICE}/month, Yearly $${YEARLY_PRICE}/year, or Lifetime as one payment: ${tiers}; full price $${LIFETIME_FULL_PRICE}. All sales are final.`
}

export function buildLlmsTxt(): string {
  const sections = LLMS_GROUPS.map(({ heading, group }) => [`## ${heading}`, '', ...PUBLIC_PAGES.filter((p) => p.group === group).map(linkLine), ''].join('\n'))
  return [
    `# ${SITE_NAME}`, '', `> ${SITE_TAGLINE}`, '',
    'Vyostra Edits is an MCP (Model Context Protocol server) for Claude Code, Claude Desktop and Codex (ChatGPT). It gives the AI app a renderer, 31 editing skills and 35 ready styles, and returns a 9:16 MP4 at 1080×1920 for Reels, Shorts and TikTok. Footage is processed on the user\'s computer and never uploaded.',
    '', '- Requirements: macOS 12+ or Windows 10/11, plus Claude Code, Claude Desktop or Codex (included with paid ChatGPT plans), and a Vyostra Edits licence. No desktop app and no server in between.',
    `- Install (macOS): \`${INSTALL_COMMANDS.mac}\``, `- Install (Windows PowerShell): \`${INSTALL_COMMANDS.windows}\``,
    `- Pricing: ${pricingLine()}`, `- Support: ${SUPPORT_EMAIL}`, `- Full text for LLMs: ${absoluteUrl('/llms-full.txt')}`, '',
    ...sections,
  ].join('\n')
}

function landingText(page: LandingPage): string {
  const sections = page.sections.flatMap((s) => [`### ${s.heading}`, '', ...s.body, ''])
  const faq = (page.faq ?? []).flatMap((item) => [`### ${item.q}`, '', item.a, ''])
  return [`## ${page.h1}`, '', `URL: ${absoluteUrl(page.path)}`, `Last updated: ${page.updatedAt}`, '', page.intro, '', `Example request: ${page.prompt}`, '', ...sections, ...faq].join('\n')
}

export function buildLlmsFullTxt(): string {
  const faq = FAQ.flatMap((item) => [`### ${item.q}`, '', item.a, ''])
  return [
    buildLlmsTxt(), '', '# Full text', '',
    '## Frequently asked questions', '', ...faq,
    `## Skills (a selection of the 31)`, '', SKILL_HIGHLIGHTS.join(', '), '',
    ...LANDING_PAGES.map(landingText),
  ].join('\n')
}

/** Paths CloudFront serves from a prerendered directory, without their trailing slash ("/" excluded). */
export function prerenderedPrefixes(): string[] {
  return PUBLIC_PAGES.filter((page) => page.path !== '/').map((page) => page.path.replace(/\/$/, ''))
}
