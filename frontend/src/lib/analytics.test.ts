// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type Analytics = typeof import('./analytics')
const DISABLE_KEY = 'ga-disable-G-TEST123'

async function freshAnalytics(): Promise<Analytics> {
  vi.resetModules()
  vi.stubEnv('DEV', false)
  vi.stubEnv('VITE_GA_MEASUREMENT_ID', 'G-TEST123')
  return import('./analytics')
}

const tagScripts = (): HTMLScriptElement[] => [...document.head.querySelectorAll<HTMLScriptElement>('script[src*="googletagmanager"]')]
const isHeld = (): unknown => Reflect.get(window, DISABLE_KEY)

function sentEvents(name: string): unknown[] {
  const queue = (Reflect.get(window, 'dataLayer') ?? []) as IArguments[]
  return queue.map((entry) => Array.from(entry)).filter((entry) => entry[0] === 'event' && entry[1] === name)
}

beforeEach(() => {
  vi.useFakeTimers()
  document.head.innerHTML = ''
  for (const key of ['gtag', 'dataLayer', DISABLE_KEY]) Reflect.deleteProperty(window, key)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

describe('one page load', () => {
  it("holds Google's tag while it starts, then sends exactly one page_view", async () => {
    const analytics = await freshAnalytics()
    analytics.initAnalytics('/')
    analytics.trackPageView('/', '', 'Home')
    tagScripts()[0]?.dispatchEvent(new Event('load'))
    expect(isHeld()).toBe(true) // Released here, the tag would still send its own page_view.
    expect(sentEvents('page_view')).toHaveLength(0)
    vi.advanceTimersByTime(analytics.RELEASE_DELAY_MS)
    expect(isHeld()).toBe(false)
    expect(sentEvents('page_view')).toHaveLength(1)
  })

  it('keeps events fired before the tag is ready, in order and once', async () => {
    const analytics = await freshAnalytics()
    analytics.initAnalytics('/')
    analytics.trackEvent('begin_checkout', { value: 29 })
    tagScripts()[0]?.dispatchEvent(new Event('load'))
    vi.advanceTimersByTime(analytics.RELEASE_DELAY_MS)
    expect(sentEvents('begin_checkout')).toEqual([['event', 'begin_checkout', { value: 29 }]])
  })

  it('loads the tag once across route changes', async () => {
    const analytics = await freshAnalytics()
    analytics.initAnalytics('/')
    analytics.initAnalytics('/docs/')
    expect(tagScripts()).toHaveLength(1)
  })
})

describe('untracked pages', () => {
  it('never loads the tag on /approve or /account', async () => {
    const analytics = await freshAnalytics()
    analytics.initAnalytics('/approve')
    analytics.initAnalytics('/account')
    expect(tagScripts()).toHaveLength(0)
    expect(isHeld()).toBe(true)
  })

  it('silences a running tag when the visitor moves to /approve', async () => {
    const analytics = await freshAnalytics()
    analytics.initAnalytics('/')
    tagScripts()[0]?.dispatchEvent(new Event('load'))
    vi.advanceTimersByTime(analytics.RELEASE_DELAY_MS)
    analytics.initAnalytics('/approve')
    expect(isHeld()).toBe(true)
    analytics.initAnalytics('/docs/')
    expect(isHeld()).toBe(false)
  })
})
