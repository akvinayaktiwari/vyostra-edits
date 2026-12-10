import * as purchaseRepository from '../repositories/purchase-repository.js'
import type { ActivePlan, Entitlement, OwnedPurchase } from '../types/index.js'

function isSubscription(p: OwnedPurchase): p is OwnedPurchase & { plan: 'monthly' | 'yearly' } {
  return p.plan === 'monthly' || p.plan === 'yearly'
}

/** A subscription counts while it is paid, or cancelled but still inside the period already paid for. */
function stillPaidFor(p: OwnedPurchase, now: number): boolean {
  const end = p.periodEnd ? Date.parse(p.periodEnd) : null
  if (p.status === 'paid') return end === null || end > now
  return p.status === 'cancelled' && end !== null && end > now
}

/** Pure: the newest subscription that still gives access, as Orion's `plan` field. */
export function pickActivePlan(purchases: OwnedPurchase[], now: number): ActivePlan | null {
  const live = purchases.filter(isSubscription).filter((p) => stillPaidFor(p, now))
  live.sort((a, b) => (b.paidAt ?? '').localeCompare(a.paidAt ?? ''))
  const best = live[0]
  if (!best) return null
  return { plan: best.plan, status: best.status === 'paid' ? 'active' : 'cancelled', periodEnd: best.periodEnd ?? null }
}

/** Pure: what this account may use, from its paid purchases. */
export function entitlementFrom(email: string, purchases: OwnedPurchase[], now: number): Entitlement {
  const lifetime = purchases.some((p) => p.plan === 'lifetime' && p.status === 'paid')
  const plan = lifetime ? null : pickActivePlan(purchases, now)
  return { email, lifetime, plan, active: lifetime || plan !== null }
}

export async function getEntitlement(email: string, now: number = Date.now()): Promise<Entitlement> {
  const purchases = await purchaseRepository.listOwnedPurchases(email)
  return entitlementFrom(email, purchases, now)
}
