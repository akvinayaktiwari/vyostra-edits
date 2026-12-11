import type { LifetimeTier } from '../../../backend/src/types/index'
import type { LifetimeOffer, PlanId, PricingSnapshot } from '../types/pricing'

import { LIFETIME_FULL_PRICE, LIFETIME_TIERS, MONTHLY_PRICE, YEARLY_PRICE } from '@pricing-config'

// Every price below is derived from backend/src/lib/pricing-config.ts, the one place prices live.
export { MONTHLY_PRICE, YEARLY_PRICE, LIFETIME_FULL_PRICE }

function firstTier(): LifetimeTier {
  const tier = LIFETIME_TIERS[0]
  if (!tier) throw new Error('pricing-config.ts must define at least one lifetime tier')
  return tier
}

const FIRST_TIER: LifetimeTier = firstTier()

// Shown until /api/pricing answers (or if it can't be reached). The server is the authority at checkout.
export const FALLBACK_PRICING: PricingSnapshot = {
  monthly: MONTHLY_PRICE,
  yearly: YEARLY_PRICE,
  lifetime: {
    price: FIRST_TIER.price,
    priceInr: FIRST_TIER.priceInr,
    fullPrice: LIFETIME_FULL_PRICE,
    nextPrice: LIFETIME_TIERS[1]?.price ?? null,
    soldCount: 0,
    soldInTier: 0,
    tierCapacity: FIRST_TIER.capacity,
    slotsLeft: FIRST_TIER.capacity,
  },
  launch: { active: false, endsAt: null },
  region: { country: null, lifetimeCurrency: 'USD' },
}

export interface LadderStep {
  price: number
  label: string
  capacity: number | null
}

function ladderLabel(capacity: number | null, index: number): string {
  if (capacity === null) return 'Everyone after'
  return index === 0 ? `First ${capacity} buyers` : `Next ${capacity} buyers`
}

export const LAUNCH_LADDER: readonly LadderStep[] = LIFETIME_TIERS.map((tier, index) => ({
  price: tier.price,
  label: ladderLabel(tier.capacity, index),
  capacity: tier.capacity,
}))

/** List price in USD for a plan, as shown before region pricing applies. */
export function planListPrice(plan: PlanId): number {
  if (plan === 'monthly') return MONTHLY_PRICE
  if (plan === 'yearly') return YEARLY_PRICE
  return FIRST_TIER.price
}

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
