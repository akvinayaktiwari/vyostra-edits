import * as purchaseRepository from '../repositories/purchase-repository.js'
import * as razorpayRepository from '../repositories/razorpay-repository.js'
import { endSubscription, fulfilPurchase, recordPeriodEnd } from './checkout-service.js'
import type { PendingCheckout, ReconcileSummary } from '../types/index.js'

// Confirms payments by asking Razorpay directly, on a schedule. This replaces the need for a
// Razorpay webhook for this product: one Razorpay account, no per-product webhook to configure.

/** Checkouts nobody paid within this window are dropped from the watch list (the purchase row stays). */
export const ABANDON_AFTER_MS = 48 * 60 * 60 * 1000

type Outcome = 'confirmed' | 'waiting' | 'abandoned' | 'ended'

interface PaymentFound {
  paymentId: string | null
  periodEnd: string | null
}

async function paymentFor(pending: PendingCheckout): Promise<PaymentFound> {
  if (pending.kind === 'order') return { paymentId: await razorpayRepository.findCapturedOrderPayment(pending.providerId), periodEnd: null }
  const { lifecycle, periodEnd } = await razorpayRepository.fetchSubscriptionLifecycle(pending.providerId)
  if (lifecycle !== 'live') return { paymentId: null, periodEnd: null }
  return { paymentId: await razorpayRepository.findSubscriptionPayment(pending.providerId), periodEnd }
}

async function checkPending(pending: PendingCheckout, now: number): Promise<Outcome> {
  const { paymentId, periodEnd } = await paymentFor(pending)
  if (paymentId) {
    await fulfilPurchase(pending.providerId, paymentId)
    if (periodEnd) await recordPeriodEnd(pending.providerId, periodEnd)
    return 'confirmed'
  }
  if (now - Date.parse(pending.createdAt) <= ABANDON_AFTER_MS) return 'waiting'
  await purchaseRepository.deletePendingCheckout(pending)
  return 'abandoned'
}

async function checkSubscription(subscriptionId: string): Promise<Outcome> {
  const { lifecycle, periodEnd } = await razorpayRepository.fetchSubscriptionLifecycle(subscriptionId)
  if (periodEnd) await recordPeriodEnd(subscriptionId, periodEnd)
  if (lifecycle !== 'ended') return 'waiting'
  await endSubscription(subscriptionId)
  return 'ended'
}

async function settle(tasks: ReadonlyArray<() => Promise<Outcome>>, summary: ReconcileSummary): Promise<void> {
  for (const task of tasks) {
    try {
      const outcome = await task()
      if (outcome === 'confirmed') summary.confirmed += 1
      if (outcome === 'ended') summary.ended += 1
      if (outcome === 'abandoned') summary.abandoned += 1
    } catch (error) {
      summary.failed += 1
      console.error('[reconcile] one item failed; it will be retried on the next run', error)
    }
  }
}

export async function reconcilePayments(now: number = Date.now()): Promise<ReconcileSummary> {
  const summary: ReconcileSummary = { confirmed: 0, ended: 0, abandoned: 0, failed: 0 }
  const pending = await purchaseRepository.listPendingCheckouts()
  await settle(pending.map((p) => () => checkPending(p, now)), summary)
  const watched = await purchaseRepository.listWatchedSubscriptions()
  await settle(watched.map((id) => () => checkSubscription(id)), summary)
  console.log('[reconcile] done', { pending: pending.length, watched: watched.length, ...summary })
  return summary
}
