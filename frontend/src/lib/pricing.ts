import type { Currency, LifetimeOffer, Price, PricingSnapshot } from '../types/pricing'

// Shown before /api/pricing answers (and if it can't be reached), so the page
// never renders empty prices. The server is the authority at checkout.
export const FALLBACK_PRICING: PricingSnapshot = {
  monthly: { USD: 29, INR: 2499 },
  yearly: { USD: 99, INR: 8299 },
  lifetime: {
    price: { USD: 29, INR: 2499 },
    fullPrice: { USD: 99, INR: 8299 },
    nextPrice: { USD: 39, INR: 3299 },
    soldCount: 0,
    soldInTier: 0,
    tierCapacity: 260,
    slotsLeft: 260,
  },
}

export interface LadderStep {
  label: string
  price: Price
}

export const LAUNCH_LADDER: readonly LadderStep[] = [
  { label: 'First 260 buyers', price: { USD: 29, INR: 2499 } },
  { label: 'Next 50', price: { USD: 39, INR: 3299 } },
  { label: 'Next 50', price: { USD: 49, INR: 4199 } },
  { label: 'Next 100', price: { USD: 79, INR: 6699 } },
  { label: 'Everyone after', price: { USD: 99, INR: 8299 } },
]

export function formatPrice(amount: number, currency: Currency): string {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US'
  return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)
}

export function savingsPercent(monthly: Price, yearly: Price, currency: Currency): number {
  return Math.round((1 - yearly[currency] / (monthly[currency] * 12)) * 100)
}

export function tierProgress(offer: LifetimeOffer): number {
  if (!offer.tierCapacity) return 100
  return Math.min(100, Math.round((offer.soldInTier / offer.tierCapacity) * 100))
}

/** Best guess for the default currency; the visitor can switch. Razorpay charges what the server prices. */
export function guessCurrency(): Currency {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
  return zone === 'Asia/Kolkata' || zone === 'Asia/Calcutta' ? 'INR' : 'USD'
}
