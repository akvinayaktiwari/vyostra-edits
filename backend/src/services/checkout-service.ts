import { generateLicenseKey, isValidHmac } from '../lib/crypto-utils.js'
import { optionalEnv, requireEnv, subscriptionPlanEnvName } from '../lib/env.js'
import { AppError } from '../lib/errors.js'
import * as purchaseRepository from '../repositories/purchase-repository.js'
import * as razorpayRepository from '../repositories/razorpay-repository.js'
import { readSession } from './auth-service.js'
import { CURRENCY, amountMinorFor, getPricingSnapshot, lifetimeChargeFor } from './pricing-service.js'
import { parseCheckoutRequest, parseVerifyRequest } from './request-parsers.js'
import type { Charge, CheckoutRequest, CheckoutSession, PurchaseRecord, VerifyRequest, VerifyResult } from '../types/index.js'

function newPurchase(req: CheckoutRequest, providerId: string, kind: PurchaseRecord['kind'], charge: Charge): PurchaseRecord {
  return {
    providerId,
    kind,
    plan: req.plan,
    currency: charge.currency,
    amountMinor: charge.amountMinor,
    email: req.email,
    status: 'created',
    licenseKey: generateLicenseKey(),
    createdAt: new Date().toISOString(),
  }
}

/** Saves the purchase and puts it on the reconcile job's list, so it is confirmed even if the browser closes. */
async function recordCheckout(purchase: PurchaseRecord): Promise<void> {
  await purchaseRepository.savePurchase(purchase)
  await purchaseRepository.savePendingCheckout({ providerId: purchase.providerId, kind: purchase.kind, createdAt: purchase.createdAt })
}

async function createLifetimeOrder(req: CheckoutRequest, keyId: string, countryHeader: string | null): Promise<CheckoutSession> {
  const snapshot = await getPricingSnapshot(countryHeader)
  const charge = lifetimeChargeFor(snapshot)
  const receipt = `vyo_${Date.now().toString(36)}`
  const notes = { plan: 'lifetime', email: req.email, usd: String(snapshot.lifetime.price) }
  const order = await razorpayRepository.createOrder(charge.amountMinor, charge.currency, receipt, notes)
  await recordCheckout(newPurchase(req, order.id, 'order', charge))
  return { kind: 'order', plan: 'lifetime', keyId, orderId: order.id, amountMinor: charge.amountMinor, currency: charge.currency, usd: snapshot.lifetime.price }
}

async function createPlanSubscription(req: CheckoutRequest, keyId: string): Promise<CheckoutSession> {
  if (req.plan === 'lifetime') throw new AppError('BAD_REQUEST', 'Lifetime is a one-time order.')
  const planId = process.env[subscriptionPlanEnvName(req.plan)]
  if (!planId) throw new AppError('CONFIG_ERROR', `Checkout for the ${req.plan} plan is not set up yet.`)
  const snapshot = await getPricingSnapshot()
  const sub = await razorpayRepository.createSubscription(planId, { plan: req.plan, email: req.email })
  const charge: Charge = { amountMinor: amountMinorFor(req.plan, snapshot), currency: CURRENCY }
  await recordCheckout(newPurchase(req, sub.id, 'subscription', charge))
  return { kind: 'subscription', plan: req.plan, keyId, subscriptionId: sub.id }
}

export interface CheckoutContext {
  /** CloudFront's viewer country; it only decides the lifetime currency, never the price tier. */
  countryHeader: string | null
  /** When signed in, the licence is issued to the Google account's email, whatever the form said. */
  sessionCookie: string | undefined
}

export async function createCheckout(body: unknown, context: CheckoutContext): Promise<CheckoutSession> {
  const parsed = parseCheckoutRequest(body)
  const user = readSession(context.sessionCookie)
  const req: CheckoutRequest = user ? { ...parsed, email: user.email } : parsed
  const countryHeader = context.countryHeader
  const keyId = optionalEnv('RAZORPAY_KEY_ID')
  if (!keyId) throw new AppError('CONFIG_ERROR', 'Checkout is not open yet. Nothing was charged.')
  return req.plan === 'lifetime' ? createLifetimeOrder(req, keyId, countryHeader) : createPlanSubscription(req, keyId)
}

/** Razorpay signs order payments as "order_id|payment_id" and subscriptions as "payment_id|subscription_id". */
function signedPayload(req: VerifyRequest): string {
  return req.kind === 'order' ? `${req.providerId}|${req.paymentId}` : `${req.paymentId}|${req.providerId}`
}

/** Marks a purchase paid once, and counts lifetime sales exactly once. Shared with the webhook path. */
export async function fulfilPurchase(providerId: string, paymentId: string): Promise<PurchaseRecord> {
  const purchase = await purchaseRepository.getPurchase(providerId)
  if (!purchase) throw new AppError('NOT_FOUND', 'No checkout found for this payment.')
  const paidAt = new Date().toISOString()
  const transitioned = await purchaseRepository.markPaid(providerId, paymentId, paidAt)
  if (transitioned && purchase.plan === 'lifetime') {
    await purchaseRepository.incrementLifetimeSold()
  }
  const owned = { providerId, plan: purchase.plan, licenseKey: purchase.licenseKey, status: 'paid' as const, paidAt: purchase.paidAt ?? paidAt }
  await purchaseRepository.saveOwnerLink(owned, purchase.email)
  await purchaseRepository.deletePendingCheckout({ providerId, kind: purchase.kind, createdAt: purchase.createdAt })
  if (purchase.kind === 'subscription') await purchaseRepository.watchSubscription(providerId)
  return { ...purchase, status: 'paid', paymentId }
}

/** Keeps a subscription's paid-until date current, so /me and the licence check know when it lapses. */
export async function recordPeriodEnd(providerId: string, periodEnd: string): Promise<void> {
  const purchase = await purchaseRepository.getPurchase(providerId)
  if (!purchase || purchase.status === 'created') return
  await purchaseRepository.setPeriodEnd(providerId, purchase.email, periodEnd)
}

/** A subscription that Razorpay reports as over: the licence stops being listed as active. Idempotent. */
export async function endSubscription(providerId: string): Promise<void> {
  const purchase = await purchaseRepository.getPurchase(providerId)
  if (!purchase) return
  await purchaseRepository.markCancelled(providerId)
  const owned = { providerId, plan: purchase.plan, licenseKey: purchase.licenseKey, status: 'cancelled' as const, paidAt: purchase.paidAt ?? null }
  await purchaseRepository.saveOwnerLink(owned, purchase.email)
  await purchaseRepository.unwatchSubscription(providerId)
}

export async function verifyPayment(body: unknown): Promise<VerifyResult> {
  const req = parseVerifyRequest(body)
  if (!isValidHmac(requireEnv('RAZORPAY_KEY_SECRET'), signedPayload(req), req.signature)) {
    throw new AppError('INVALID_SIGNATURE', 'Payment signature did not match.')
  }
  const purchase = await fulfilPurchase(req.providerId, req.paymentId)
  return { plan: purchase.plan, licenseKey: purchase.licenseKey, email: purchase.email }
}
