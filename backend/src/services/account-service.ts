import * as purchaseRepository from '../repositories/purchase-repository.js'
import { authConfig, readSession } from './auth-service.js'
import { entitlementFrom } from './entitlement-service.js'
import { resolveRegion } from './pricing-service.js'
import type { MeResponse, PlanId } from '../types/index.js'

/** What the site shows for this visitor: who they are, Lifetime or a running plan, and their licences. */
export async function getMe(sessionCookie: string | undefined, countryHeader: string | null): Promise<MeResponse> {
  const signInAvailable = authConfig() !== null
  const country = resolveRegion(countryHeader).country
  const user = readSession(sessionCookie)
  if (!user) return { signInAvailable, user: null, lifetime: false, plan: null, purchases: [], country }
  const purchases = await purchaseRepository.listOwnedPurchases(user.email)
  const { lifetime, plan } = entitlementFrom(user.email, purchases, Date.now())
  return { signInAvailable, user, lifetime, plan, purchases, country }
}

export function parseBuyPlan(raw: string | undefined): PlanId {
  return raw === 'monthly' || raw === 'yearly' ? raw : 'lifetime'
}

/**
 * Orion's /account/buy: signed out -> sign in first and come back; already on Lifetime -> Account;
 * otherwise -> the site with ?pay=<plan>, which opens checkout straight away.
 */
export async function buyRedirect(plan: PlanId, sessionCookie: string | undefined): Promise<string> {
  const self = `/api/account/buy${plan === 'lifetime' ? '' : `?plan=${plan}`}`
  const user = readSession(sessionCookie)
  if (!user) return authConfig() ? `/api/auth/start?next=${encodeURIComponent(self)}` : `/?pay=${plan}`
  const purchases = await purchaseRepository.listOwnedPurchases(user.email)
  if (entitlementFrom(user.email, purchases, Date.now()).lifetime) return '/account'
  return `/?pay=${plan}`
}
