import { optionalEnv } from '../lib/env.js'
import { CURRENCY, INR_COUNTRIES, LIFETIME_FULL_PRICE, LIFETIME_TIERS, MONTHLY_PRICE, YEARLY_PRICE } from '../lib/pricing-config.js'
import * as purchaseRepository from '../repositories/purchase-repository.js'
import type { BuyerRegion, Charge, LaunchWindow, LifetimeOffer, LifetimeTier, PlanId, PricingSnapshot } from '../types/index.js'

function offerFor(tiers: readonly LifetimeTier[], i: number, soldCount: number, consumed: number): LifetimeOffer {
  const tier = tiers[i] as LifetimeTier
  const soldInTier = soldCount - consumed
  return {
    price: tier.price,
    priceInr: tier.priceInr,
    fullPrice: LIFETIME_FULL_PRICE,
    nextPrice: tiers[i + 1]?.price ?? null,
    soldCount,
    soldInTier,
    tierCapacity: tier.capacity,
    slotsLeft: tier.capacity === null ? null : Math.max(tier.capacity - soldInTier, 0),
  }
}

/** Pure: which launch tier applies after `soldCount` lifetime licences have sold. */
export function resolveLifetimeOffer(soldCount: number, tiers: readonly LifetimeTier[] = LIFETIME_TIERS): LifetimeOffer {
  let consumed = 0
  for (let i = 0; i < tiers.length; i += 1) {
    const tier = tiers[i] as LifetimeTier
    const isLast = tier.capacity === null || i === tiers.length - 1
    if (isLast || soldCount < consumed + (tier.capacity ?? 0)) return offerFor(tiers, i, soldCount, consumed)
    consumed += tier.capacity ?? 0
  }
  throw new Error('LIFETIME_TIERS must not be empty')
}

/** Pure: the launch window from an ISO deadline. A missing or unparseable deadline means no countdown. */
export function resolveLaunchWindow(endsAtIso: string | null, now: Date = new Date()): LaunchWindow {
  if (!endsAtIso) return { active: false, endsAt: null }
  const endsAt = Date.parse(endsAtIso)
  if (Number.isNaN(endsAt)) {
    console.error('[pricing] LAUNCH_ENDS_AT is not a valid ISO date; countdown disabled', { endsAtIso })
    return { active: false, endsAt: null }
  }
  return { active: endsAt > now.getTime(), endsAt: new Date(endsAt).toISOString() }
}

/** Pure: normalises a viewer-country header ("IN", "us") into a region. */
export function resolveRegion(countryHeader: string | null): BuyerRegion {
  const country = countryHeader && /^[a-z]{2}$/i.test(countryHeader) ? countryHeader.toUpperCase() : null
  return { country, lifetimeCurrency: country && INR_COUNTRIES.includes(country) ? 'INR' : CURRENCY }
}

export async function getPricingSnapshot(countryHeader: string | null = null): Promise<PricingSnapshot> {
  const soldCount = await purchaseRepository.getLifetimeSoldCount()
  return {
    monthly: MONTHLY_PRICE,
    yearly: YEARLY_PRICE,
    lifetime: resolveLifetimeOffer(soldCount),
    launch: resolveLaunchWindow(optionalEnv('LAUNCH_ENDS_AT')),
    region: resolveRegion(countryHeader),
  }
}

/** Server-side USD price in cents. The client never sends an amount. Subscriptions are always USD. */
export function amountMinorFor(plan: PlanId, snapshot: Pick<PricingSnapshot, 'monthly' | 'yearly' | 'lifetime'>): number {
  const price = plan === 'lifetime' ? snapshot.lifetime.price : snapshot[plan]
  return Math.round(price * 100)
}

/** Server-side lifetime charge: rupees (paise) for buyers in India, otherwise US cents. */
export function lifetimeChargeFor(snapshot: PricingSnapshot): Charge {
  if (snapshot.region.lifetimeCurrency === 'INR') {
    return { amountMinor: Math.round(snapshot.lifetime.priceInr * 100), currency: 'INR' }
  }
  return { amountMinor: amountMinorFor('lifetime', snapshot), currency: CURRENCY }
}

export { CURRENCY }
