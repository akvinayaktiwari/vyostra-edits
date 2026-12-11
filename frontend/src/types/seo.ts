// Types for the public page registry: one source for page meta, prerender, sitemap, llms.txt and CloudFront.

import type { FaqItem } from '../content/site-content'

export type ContentGroup = 'Home' | 'Product' | 'Pricing' | 'Skills' | 'Use cases' | 'Docs' | 'Legal'

/** One public, indexable, prerendered page. `path` is the served form, with a trailing slash. */
export interface PageEntry {
  path: string
  /** Title without the " · Vyostra Edits" suffix (the home page carries the brand itself). */
  title: string
  description: string
  /** ISO date the content last changed. Shown on the page and used as the sitemap lastmod. */
  updatedAt: string
  group: ContentGroup
  /** One line for llms.txt. */
  summary: string
}

/** A question-shaped H2 and its answer paragraphs. */
export interface LandingSection {
  heading: string
  body: readonly string[]
}

/** A before/after pair from public/videos. */
export interface LandingVideo {
  /** The finished edit: /videos/<src>.mp4 (with /videos/<src>.jpg as its poster). */
  src: string
  /** The unedited input, e.g. "raw/vortex" for /videos/raw/vortex.mp4, when one exists. */
  before?: string
  /** Shown under the before clip, e.g. "Raw clip · 0:18". */
  beforeText?: string
  title: string
  caption: string
}

/** A content page under /skills/, /use-cases/ or the product pages. */
export interface LandingPage extends PageEntry {
  eyebrow: string
  h1: string
  /** 2 or 3 sentences that fully answer the page's question. Starts with the product name. */
  intro: string
  video?: LandingVideo
  /** One example request to paste into Claude or Codex. */
  prompt: string
  sections: readonly LandingSection[]
  faq?: readonly FaqItem[]
  /** Paths of at least three sibling pages. */
  related: readonly string[]
}
