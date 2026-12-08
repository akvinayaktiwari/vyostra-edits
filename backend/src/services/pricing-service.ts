import { LIFETIME_FULL_PRICE, LIFETIME_TIERS, MONTHLY_PRICE, YEARLY_PRICE } from '../lib/pricing-config.js'
import * as purchaseRepository from '../repositories/purchase-repository.js'
import type { Currency, LifetimeOffer, LifetimeTier, PlanId, PricingSnapshot } from '../types/index.js'

/** Pure: which launch tier applies after `soldCount` lifetime licences have sold. */
export function resolveLifetimeOffer(soldCount: number, tiers: readonly LifetimeTier[] = LIFETIME_TIERS): LifetimeOffer {
  let consumed = 0
  for (let i = 0; i < tiers.length; i += 1) {
    const tier = tiers[i] as LifetimeTier
    const isLast = tier.capacity === null || i === tiers.length - 1
    if (isLast || soldCount < consumed + (tier.capacity ?? 0)) {
      const soldInTier = soldCount - consumed
      const capacity = tier.capacity
      return {
        price: tier.price,
        fullPrice: LIFETIME_FULL_PRICE,
        nextPrice: tiers[i + 1]?.price ?? null,
        soldCount,
        soldInTier,
        tierCapacity: capacity,
        slotsLeft: capacity === null ? null : Math.max(capacity - soldInTier, 0),
      }
    }
    consumed += tier.capacity ?? 0
  }
  throw new Error('LIFETIME_TIERS must not be empty')
}

export async function getPricingSnapshot(): Promise<PricingSnapshot> {
  const soldCount = await purchaseRepository.getLifetimeSoldCount()
  return { monthly: MONTHLY_PRICE, yearly: YEARLY_PRICE, lifetime: resolveLifetimeOffer(soldCount) }
}

/** Server-side price in minor units (cents / paise). The client never sends an amount. */
export function amountMinorFor(plan: PlanId, currency: Currency, snapshot: PricingSnapshot): number {
  const price = plan === 'lifetime' ? snapshot.lifetime.price : snapshot[plan]
  return Math.round(price[currency] * 100)
}
