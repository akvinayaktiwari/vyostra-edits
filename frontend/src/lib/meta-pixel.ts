// Meta Pixel for ad measurement. Does nothing unless VITE_META_PIXEL_ID is set at build time.
// Events: PageView (every route), ViewContent (home), InitiateCheckout (checkout opened), Purchase (payment verified).

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue: unknown[]; loaded: boolean; version: string; push: unknown }

declare global {
  interface Window {
    fbq?: Fbq
    _fbq?: Fbq
  }
}

const PIXEL_ID = (import.meta.env.VITE_META_PIXEL_ID as string | undefined)?.trim() ?? ''
let started = false

export function initMetaPixel(): void {
  if (!PIXEL_ID || started || typeof window === 'undefined') return
  started = true
  if (!window.fbq) {
    const fbq = function (...args: unknown[]): void {
      if (fbq.callMethod) fbq.callMethod(...args)
      else fbq.queue.push(args)
    } as Fbq
    fbq.push = fbq
    fbq.loaded = true
    fbq.version = '2.0'
    fbq.queue = []
    window.fbq = fbq
    window._fbq = fbq
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://connect.facebook.net/en_US/fbevents.js'
    document.head.appendChild(script)
  }
  window.fbq('init', PIXEL_ID)
}

export function trackPixel(event: string, params?: Record<string, unknown>, eventId?: string): void {
  if (!PIXEL_ID || !window.fbq) return
  try {
    if (eventId) window.fbq('track', event, params ?? {}, { eventID: eventId })
    else window.fbq('track', event, params ?? {})
  } catch (error) {
    console.warn('[pixel] track failed', error)
  }
}
