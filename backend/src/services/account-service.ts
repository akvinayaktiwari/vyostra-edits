import * as purchaseRepository from '../repositories/purchase-repository.js'
import { googleConfig, readSession } from './auth-service.js'
import type { MeResponse } from '../types/index.js'

/** What the site shows for this visitor: whether sign-in exists, who they are, and the licences they own. */
export async function getMe(sessionCookie: string | undefined): Promise<MeResponse> {
  const signInAvailable = googleConfig() !== null
  const user = readSession(sessionCookie)
  if (!user) return { signInAvailable, user: null, lifetime: false, purchases: [] }
  const purchases = await purchaseRepository.listOwnedPurchases(user.email)
  const lifetime = purchases.some((p) => p.plan === 'lifetime' && p.status === 'paid')
  return { signInAvailable, user, lifetime, purchases }
}
