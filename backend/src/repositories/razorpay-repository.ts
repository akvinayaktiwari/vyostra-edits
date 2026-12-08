import { getRazorpayClient } from '../lib/clients.js'
import { AppError } from '../lib/errors.js'
import type { Currency, RazorpayOrder, RazorpaySubscriptionRef } from '../types/index.js'

// The Razorpay SDK rejects with a plain object ({ statusCode, error }), not an
// Error, so String(err) would print "[object Object]". Normalise it here.
interface SdkRejection {
  statusCode?: number
  error?: { code?: string; description?: string }
}

function isSdkRejection(value: unknown): value is SdkRejection {
  return typeof value === 'object' && value !== null && ('error' in value || 'statusCode' in value)
}

function toProviderError(operation: string, error: unknown): AppError {
  if (isSdkRejection(error)) {
    const detail = error.error?.description ?? 'no description'
    console.error(`[razorpay] ${operation} failed`, { status: error.statusCode, code: error.error?.code, detail })
    return new AppError('PROVIDER_ERROR', `Payment provider rejected the request: ${detail}`)
  }
  console.error(`[razorpay] ${operation} failed`, error)
  return new AppError('PROVIDER_ERROR', 'Payment provider is unreachable. Nothing was charged.')
}

export async function createOrder(
  amountMinor: number,
  currency: Currency,
  receipt: string,
  notes: Record<string, string>
): Promise<RazorpayOrder> {
  try {
    const order = await getRazorpayClient().orders.create({ amount: amountMinor, currency, receipt, notes })
    return { id: order.id, amount: Number(order.amount), currency: order.currency }
  } catch (error) {
    throw toProviderError('createOrder', error)
  }
}

export async function createSubscription(
  planId: string,
  notes: Record<string, string>
): Promise<RazorpaySubscriptionRef> {
  try {
    const sub = await getRazorpayClient().subscriptions.create({
      plan_id: planId,
      total_count: 120,
      quantity: 1,
      customer_notify: 1,
      notes,
    })
    return { id: sub.id, status: sub.status }
  } catch (error) {
    throw toProviderError('createSubscription', error)
  }
}
