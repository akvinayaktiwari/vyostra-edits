import type { LifetimeOffer, PricingSnapshot } from '../types/pricing'

// Shown until /api/pricing answers (or if it can't be reached). The server is the authority at checkout.
export const FALLBACK_PRICING: PricingSnapshot = {
  monthly: 29,
  yearly: 99,
  lifetime: { price: 29, priceInr: 2499, fullPrice: 99, nextPrice: 39, soldCount: 0, soldInTier: 0, tierCapacity: 540, slotsLeft: 540 },
  launch: { active: false, endsAt: null },
  region: { country: null, lifetimeCurrency: 'USD' },
}

export interface LadderStep {
  price: number
  label: string
  capacity: number | null
}

export const LAUNCH_LADDER: readonly LadderStep[] = [
  { price: 29, label: 'First 540 buyers', capacity: 540 },
  { price: 39, label: 'Next 50 buyers', capacity: 50 },
  { price: 49, label: 'Next 50 buyers', capacity: 50 },
  { price: 79, label: 'Next 100 buyers', capacity: 100 },
  { price: 99, label: 'Everyone after', capacity: null },
]

export function usd(amount: number, decimals = 0): string {
  return `$${amount.toFixed(decimals)}`
}

export function inr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`
}

/** "5h 03m 12s" until `endsAtMs`, or null once it has passed. */
export function countdownLabel(endsAtMs: number, nowMs: number): string | null {
  const left = endsAtMs - nowMs
  if (left <= 0) return null
  const pad = (n: number): string => String(n).padStart(2, '0')
  const hours = Math.floor(left / 3_600_000)
  return `${hours}h ${pad(Math.floor((left % 3_600_000) / 60_000))}m ${pad(Math.floor((left % 60_000) / 1000))}s`
}

export function savingsPercent(monthly: number, yearly: number): number {
  return Math.round((1 - yearly / (monthly * 12)) * 100)
}

export function tierProgress(offer: LifetimeOffer): number {
  if (!offer.tierCapacity) return 100
  return Math.min(100, (offer.soldInTier / offer.tierCapacity) * 100)
}

/** "left" label for a ladder row, given the live offer. */
export function ladderRowStatus(step: LadderStep, offer: LifetimeOffer): { live: boolean; left: string } {
  const live = step.price === offer.price
  if (step.capacity === null) return { live, left: 'Full price' }
  if (live) return { live, left: `${offer.slotsLeft ?? 0} left` }
  return { live, left: step.price < offer.price ? 'Sold out' : `${step.capacity} left` }
}
