import { isValidHmac } from '../lib/crypto-utils.js'
import { requireEnv } from '../lib/env.js'
import { AppError } from '../lib/errors.js'
import * as purchaseRepository from '../repositories/purchase-repository.js'
import { fulfilPurchase } from './checkout-service.js'
import type { RazorpayWebhookEvent } from '../types/index.js'

function parseEvent(rawBody: string): RazorpayWebhookEvent {
  try {
    const parsed: unknown = JSON.parse(rawBody)
    if (typeof parsed !== 'object' || parsed === null || !('event' in parsed)) {
      throw new AppError('BAD_REQUEST', 'Webhook body has no event.')
    }
    return parsed as RazorpayWebhookEvent
  } catch (error) {
    if (error instanceof AppError) throw error
    throw new AppError('BAD_REQUEST', 'Webhook body is not valid JSON.')
  }
}

async function handlePaid(event: RazorpayWebhookEvent): Promise<void> {
  const payment = event.payload.payment?.entity
  const providerId = event.payload.subscription?.entity?.id ?? payment?.order_id ?? event.payload.order?.entity?.id
  if (!providerId || !payment?.id) {
    console.warn('[webhook] paid event without ids, skipping', { event: event.event })
    return
  }
  try {
    await fulfilPurchase(providerId, payment.id)
  } catch (error) {
    // Orders created outside this app (e.g. the main Vyostra product on the same
    // Razorpay account) arrive here too. They are not ours, so acknowledge them.
    if (error instanceof AppError && error.code === 'NOT_FOUND') return
    throw error
  }
}

async function handleCancelled(event: RazorpayWebhookEvent): Promise<void> {
  const id = event.payload.subscription?.entity?.id
  if (!id) return
  const existing = await purchaseRepository.getPurchase(id)
  if (existing) await purchaseRepository.markCancelled(id)
}

export async function handleRazorpayWebhook(rawBody: string, signature: string | undefined): Promise<void> {
  if (!signature || !isValidHmac(requireEnv('RAZORPAY_WEBHOOK_SECRET'), rawBody, signature)) {
    throw new AppError('INVALID_SIGNATURE', 'Webhook signature did not match.')
  }
  const event = parseEvent(rawBody)
  switch (event.event) {
    case 'order.paid':
    case 'subscription.charged':
      await handlePaid(event)
      return
    case 'subscription.cancelled':
    case 'subscription.completed':
      await handleCancelled(event)
      return
    default:
      return
  }
}
