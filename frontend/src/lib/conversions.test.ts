// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

type Spy = ReturnType<typeof vi.fn>

/** Loads the tag on the home page and lets it finish starting. */
function startTag(analytics: typeof import('./analytics')): void {
  vi.useFakeTimers()
  analytics.initAnalytics('/')
  document.head.querySelector('script:last-of-type')?.dispatchEvent(new Event('load'))
  vi.advanceTimersByTime(analytics.RELEASE_DELAY_MS)
  vi.useRealTimers()
}

async function loadWithAnalyticsOn(): Promise<{ conversions: typeof import('./conversions'); analytics: typeof import('./analytics'); gtag: Spy; fbq: Spy }> {
  vi.resetModules()
  vi.stubEnv('DEV', false)
  vi.stubEnv('VITE_GA_MEASUREMENT_ID', 'G-TEST123')
  const gtag = vi.fn()
  const fbq = vi.fn()
  Reflect.deleteProperty(window, 'gtag')
  Object.assign(window, { fbq })
  const analytics = await import('./analytics')
  const conversions = await import('./conversions')
  startTag(analytics)
  Object.assign(window, { gtag }) // The tag is running now: watch what is sent from here on.
  return { conversions, analytics, gtag, fbq }
}

beforeEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('analytics paths and UTM handling', () => {
  it('never tracks approval, account or API paths', async () => {
    const { analytics } = await loadWithAnalyticsOn()
    expect(analytics.isTrackedPath('/approve')).toBe(false)
    expect(analytics.isTrackedPath('/account')).toBe(false)
    expect(analytics.isTrackedPath('/skills/amber/')).toBe(true)
    expect(analytics.isTrackedPath('/accounting')).toBe(true)
  })

  it('keeps only UTM tags in page_location', async () => {
    const { analytics } = await loadWithAnalyticsOn()
    expect(analytics.utmQuery('?code=secret&utm_source=facebook&utm_medium=paid_social')).toBe('?utm_source=facebook&utm_medium=paid_social')
    expect(analytics.utmQuery('?code=secret')).toBe('')
  })

  it("maps stored UTM tags to GA4's campaign fields", async () => {
    const { analytics } = await loadWithAnalyticsOn()
    analytics.captureUtm('?utm_source=facebook&utm_campaign=launch')
    expect(analytics.campaignParams()).toEqual({ campaign_source: 'facebook', campaign_name: 'launch' })
  })
})

describe('trackPurchase', () => {
  const purchase = { transactionId: 'pay_ABC123', plan: 'lifetime' as const, value: 29, currency: 'USD' }

  it('sends the same id to GA4 (transaction_id) and the Pixel (eventID)', async () => {
    const { conversions, gtag, fbq } = await loadWithAnalyticsOn()
    conversions.trackPurchase(purchase)
    expect(gtag).toHaveBeenCalledWith('event', 'purchase', expect.objectContaining({ transaction_id: 'pay_ABC123', value: 29, currency: 'USD' }))
    expect(fbq).toHaveBeenCalledWith('track', 'Purchase', expect.objectContaining({ value: 29 }), { eventID: 'pay_ABC123' })
  })

  it('reports a transaction only once on a device', async () => {
    const { conversions, gtag } = await loadWithAnalyticsOn()
    conversions.trackPurchase(purchase)
    conversions.trackPurchase(purchase)
    expect(gtag.mock.calls.filter((call) => call[1] === 'purchase')).toHaveLength(1)
  })

  it('sends begin_checkout and InitiateCheckout together', async () => {
    const { conversions, gtag, fbq } = await loadWithAnalyticsOn()
    conversions.trackBeginCheckout({ plan: 'monthly', value: 29, currency: 'USD' })
    expect(gtag).toHaveBeenCalledWith('event', 'begin_checkout', expect.objectContaining({ value: 29 }))
    expect(fbq).toHaveBeenCalledWith('track', 'InitiateCheckout', expect.objectContaining({ value: 29 }))
  })
})
