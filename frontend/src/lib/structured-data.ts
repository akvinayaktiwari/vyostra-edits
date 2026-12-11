// JSON-LD builders. Every node is typed with schema-dts so a misspelt property fails the build.
// No aggregateRating or review nodes: there are no real reviews yet, and invented ones break Google's rules.

import type { BreadcrumbList, FAQPage, Offer, Organization, SoftwareApplication, VideoObject, WebSite } from 'schema-dts'
import type { FaqItem } from '../content/site-content'
import { VIDEO_MANIFEST } from '../content/video-manifest'
import type { LandingVideo } from '../types/seo'
import { LAUNCH_LADDER, MONTHLY_PRICE, YEARLY_PRICE } from './pricing'
import { SITE_NAME, SITE_TAGLINE, SITE_URL, absoluteUrl } from './site'

/** The parent company's site, from VITE_PARENT_SITE_URL. Its Organization node is reused, not redefined. */
const PARENT_SITE_URL: string = (import.meta.env.VITE_PARENT_SITE_URL ?? '').replace(/\/+$/, '')
const ORGANIZATION_ID = `${PARENT_SITE_URL}/#organization`
const WEBSITE_ID = `${SITE_URL}/#website`
const SOFTWARE_ID = `${SITE_URL}/#software`

export type JsonLdNode = Organization | WebSite | SoftwareApplication | FAQPage | BreadcrumbList | VideoObject

export interface Crumb {
  name: string
  path: string
}

/** A reference to vyostra.com's Organization, with just enough to stand alone. */
export function organizationNode(): Organization {
  return { '@type': 'Organization', '@id': ORGANIZATION_ID, name: 'Vyostra AI', url: `${PARENT_SITE_URL}/`, logo: absoluteUrl('/logo-mark.png') }
}

export function websiteNode(): WebSite {
  return { '@type': 'WebSite', '@id': WEBSITE_ID, name: SITE_NAME, url: absoluteUrl('/'), description: SITE_TAGLINE, publisher: { '@id': ORGANIZATION_ID } }
}

function offer(name: string, price: number, path: string): Offer {
  return { '@type': 'Offer', name, price: String(price), priceCurrency: 'USD', url: absoluteUrl(path), availability: 'https://schema.org/InStock' }
}

/** Lifetime is listed at the current launch tier, the price a buyer pays today. */
function planOffers(): Offer[] {
  const lifetime = LAUNCH_LADDER[0]
  const offers = [offer('Monthly', MONTHLY_PRICE, '/pricing/'), offer('Yearly', YEARLY_PRICE, '/pricing/')]
  return lifetime ? [...offers, offer('Lifetime', lifetime.price, '/pricing/')] : offers
}

export function softwareApplicationNode(): SoftwareApplication {
  return {
    '@type': 'SoftwareApplication',
    '@id': SOFTWARE_ID,
    name: SITE_NAME,
    description: SITE_TAGLINE,
    url: absoluteUrl('/'),
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'macOS 12+, Windows 10, Windows 11',
    offers: planOffers(),
    publisher: { '@id': ORGANIZATION_ID },
  }
}

export function faqPageNode(items: readonly FaqItem[], path: string): FAQPage {
  return {
    '@type': 'FAQPage',
    '@id': `${absoluteUrl(path)}#faq`,
    mainEntity: items.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
  }
}

export function breadcrumbNode(crumbs: readonly Crumb[]): BreadcrumbList {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, name: crumb.name, item: absoluteUrl(crumb.path) })),
  }
}

/** ISO 8601 duration, e.g. 16 -> "PT16S". */
function isoDuration(seconds: number): string {
  return `PT${Math.max(1, Math.round(seconds))}S`
}

/** Null when the video is not in the manifest: a VideoObject without real facts is worse than none. */
export function videoObjectNode(video: LandingVideo): VideoObject | null {
  const facts = VIDEO_MANIFEST[video.src]
  if (!facts) return null
  return {
    '@type': 'VideoObject',
    name: video.title,
    description: video.caption,
    thumbnailUrl: absoluteUrl(`/videos/${video.src}.jpg`),
    contentUrl: absoluteUrl(`/videos/${video.src}.mp4`),
    uploadDate: facts.uploadDate,
    duration: isoDuration(facts.durationSeconds),
  }
}

/** One @graph document, so all nodes on a page share @ids. */
export function graphDocument(nodes: readonly JsonLdNode[]): string {
  // "<" is escaped so no string inside can close the <script> element early.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c')
}
