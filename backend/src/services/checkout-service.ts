import { generateLicenseKey, isValidHmac } from '../lib/crypto-utils.js'
import { requireEnv, subscriptionPlanEnvName } from '../lib/env.js'
import { AppError } from '../lib/errors.js'
import * as purchaseRepository from '../repositories/purchase-repository.js'
import * as razorpayRepository from '../repositories/razorpay-repository.js'
import { amountMinorFor, getPricingSnapshot } from './pricing-service.js'
import { parseCheckoutRequest, parseVerifyRequest } from './request-parsers.js'
import type { CheckoutRequest, CheckoutSession, PurchaseRecord, VerifyRequest, VerifyResult } from '../types/index.js'

function newPurchase(req: CheckoutRequest, providerId: string, kind: PurchaseRecord['kind'], amountMinor: number): PurchaseRecord {
  return {
    providerId,
    kind,
    plan: req.plan,
    currency: req.currency,
    amountMinor,
    email: req.email,
    status: 'created',
    licenseKey: generateLicenseKey(),
    createdAt: new Date().toISOString(),
  }
}

async function createLifetimeOrder(req: CheckoutRequest, keyId: string): Promise<CheckoutSession> {
  const snapshot = await getPricingSnapshot()
  const amountMinor = amountMinorFor('lifetime', req.currency, snapshot)
  const receipt = `vyo_${Date.now().toString(36)}`
  const order = await razorpayRepository.createOrder(amountMinor, req.currency, receipt, { plan: 'lifetime', email: req.email })
  await purchaseRepository.savePurchase(newPurchase(req, order.id, 'order', amountMinor))
  return { kind: 'order', plan: 'lifetime', keyId, orderId: order.id, amountMinor, currency: req.currency }
}

async function createPlanSubscription(req: CheckoutRequest, keyId: string): Promise<CheckoutSession> {
  if (req.plan === 'lifetime') throw new AppError('BAD_REQUEST', 'Lifetime is a one-time order.')
  const planEnv = subscriptionPlanEnvName(req.plan, req.currency)
  const planId = process.env[planEnv]
  if (!planId) throw new AppError('CONFIG_ERROR', `Checkout for ${req.plan} in ${req.currency} is not set up yet.`)
  const snapshot = await getPricingSnapshot()
  const sub = await razorpayRepository.createSubscription(planId, { plan: req.plan, email: req.email })
  await purchaseRepository.savePurchase(newPurchase(req, sub.id, 'subscription', amountMinorFor(req.plan, req.currency, snapshot)))
  return { kind: 'subscription', plan: req.plan, keyId, subscriptionId: sub.id }
}

export async function createCheckout(body: unknown): Promise<CheckoutSession> {
  const req = parseCheckoutRequest(body)
  const keyId = requireEnv('RAZORPAY_KEY_ID')
  return req.plan === 'lifetime' ? createLifetimeOrder(req, keyId) : createPlanSubscription(req, keyId)
}

/** Razorpay signs order payments as "order_id|payment_id" and subscriptions as "payment_id|subscription_id". */
function signedPayload(req: VerifyRequest): string {
  return req.kind === 'order' ? `${req.providerId}|${req.paymentId}` : `${req.paymentId}|${req.providerId}`
}

/** Marks a purchase paid once, and counts lifetime sales exactly once. Shared with the webhook path. */
export async function fulfilPurchase(providerId: string, paymentId: string): Promise<PurchaseRecord> {
  const purchase = await purchaseRepository.getPurchase(providerId)
  if (!purchase) throw new AppError('NOT_FOUND', 'No checkout found for this payment.')
  const transitioned = await purchaseRepository.markPaid(providerId, paymentId, new Date().toISOString())
  if (transitioned && purchase.plan === 'lifetime') {
    await purchaseRepository.incrementLifetimeSold()
  }
  return { ...purchase, status: 'paid', paymentId }
}

export async function verifyPayment(body: unknown): Promise<VerifyResult> {
  const req = parseVerifyRequest(body)
  if (!isValidHmac(requireEnv('RAZORPAY_KEY_SECRET'), signedPayload(req), req.signature)) {
    throw new AppError('INVALID_SIGNATURE', 'Payment signature did not match.')
  }
  const purchase = await fulfilPurchase(req.providerId, req.paymentId)
  return { plan: purchase.plan, licenseKey: purchase.licenseKey, email: purchase.email }
}
