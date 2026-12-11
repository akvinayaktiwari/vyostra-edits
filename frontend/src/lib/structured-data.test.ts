import { describe, expect, it } from 'vitest'
import { MONTHLY_PRICE, YEARLY_PRICE } from './pricing'
import { graphDocument, softwareApplicationNode, videoObjectNode } from './structured-data'

describe('structured data', () => {
  it('lists the plans at the prices in pricing-config.ts', () => {
    const offers = JSON.stringify(softwareApplicationNode().offers)
    expect(offers).toContain(`"price":"${MONTHLY_PRICE}"`)
    expect(offers).toContain(`"price":"${YEARLY_PRICE}"`)
  })

  it('never claims ratings or reviews', () => {
    const doc = graphDocument([softwareApplicationNode()])
    expect(doc).not.toMatch(/aggregateRating|"review"/)
  })

  it('builds VideoObjects only from measured videos', () => {
    expect(videoObjectNode({ src: 'amber', title: 't', caption: 'c' })?.duration).toMatch(/^PT\d+S$/)
    expect(videoObjectNode({ src: 'not-a-video', title: 't', caption: 'c' })).toBeNull()
  })

  it('escapes "<" so JSON-LD cannot close its script tag', () => {
    expect(graphDocument([{ '@type': 'WebSite', name: '</script>' }])).not.toContain('</script>')
  })
})
