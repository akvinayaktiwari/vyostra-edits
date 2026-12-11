import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { LANDING_PAGES, PUBLIC_PAGES, pageByPath } from '../content/page-registry'
import { MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH, documentTitle } from './site'

const PUBLIC_DIR = path.resolve(__dirname, '../../public')

describe('every public page fits a search result and is unique', () => {
  it.each(PUBLIC_PAGES.map((page) => [page.path, page] as const))('%s', (_path, page) => {
    expect(documentTitle(page.title).length).toBeLessThanOrEqual(MAX_TITLE_LENGTH)
    expect(page.description.length).toBeLessThanOrEqual(MAX_DESCRIPTION_LENGTH)
    expect(page.path.endsWith('/')).toBe(true)
    expect(page.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('has no duplicate paths, titles or descriptions', () => {
    for (const key of ['path', 'title', 'description'] as const) {
      expect(new Set(PUBLIC_PAGES.map((page) => page[key])).size).toBe(PUBLIC_PAGES.length)
    }
  })

  it('has at least 25 indexable pages', () => {
    expect(PUBLIC_PAGES.length).toBeGreaterThanOrEqual(25)
  })
})

describe('content pages', () => {
  it.each(LANDING_PAGES.map((page) => [page.path, page] as const))('%s links to 3+ real pages and real videos', (_path, page) => {
    expect(page.related.length).toBeGreaterThanOrEqual(3)
    for (const related of page.related) expect(pageByPath(related), related).toBeDefined()
    if (page.video) {
      expect(existsSync(path.join(PUBLIC_DIR, 'videos', `${page.video.src}.mp4`))).toBe(true)
      expect(existsSync(path.join(PUBLIC_DIR, 'videos', `${page.video.src}.jpg`))).toBe(true)
      if (page.video.before) expect(existsSync(path.join(PUBLIC_DIR, 'videos', `${page.video.before}.mp4`))).toBe(true)
    }
  })

  it('opens each intro with the product name, so an answer engine can quote it alone', () => {
    for (const page of LANDING_PAGES) expect(page.intro, page.path).toMatch(/Vyostra Edits/)
  })
})
