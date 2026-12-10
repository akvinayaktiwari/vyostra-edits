import { getRazorpayClient } from '../lib/clients.js'
import { AppError } from '../lib/errors.js'
import type { Currency, RazorpayOrder, RazorpaySubscriptionRef, SubscriptionState } from '../types/index.js'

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

/** The captured payment id for an order, or null while it is unpaid. */
export async function findCapturedOrderPayment(orderId: string): Promise<string | null> {
  try {
    const payments = await getRazorpayClient().orders.fetchPayments(orderId)
    return payments.items.find((p) => p.status === 'captured')?.id ?? null
  } catch (error) {
    throw toProviderError('fetchPayments', error)
  }
}

const LIVE_STATUSES: readonly string[] = ['active', 'authenticated', 'pending']
const ENDED_STATUSES: readonly string[] = ['halted', 'cancelled', 'completed', 'expired']

/** Where a subscription is in its life: not yet charged, charged and running, or over. */
export async function fetchSubscriptionLifecycle(subscriptionId: string): Promise<SubscriptionState> {
  try {
    const sub = await getRazorpayClient().subscriptions.fetch(subscriptionId)
    const periodEnd = typeof sub.current_end === 'number' && sub.current_end > 0 ? new Date(sub.current_end * 1000).toISOString() : null
    if (ENDED_STATUSES.includes(sub.status)) return { lifecycle: 'ended', paidCount: sub.paid_count, periodEnd }
    const charged = sub.paid_count > 0 && LIVE_STATUSES.includes(sub.status)
    return { lifecycle: charged ? 'live' : 'pending', paidCount: sub.paid_count, periodEnd }
  } catch (error) {
    throw toProviderError('fetchSubscription', error)
  }
}

/** The payment id of a subscription's first paid invoice, used as its proof of payment. */
export async function findSubscriptionPayment(subscriptionId: string): Promise<string | null> {
  try {
    const invoices = await getRazorpayClient().invoices.all({ subscription_id: subscriptionId })
    return invoices.items.find((i) => i.status === 'paid' && i.payment_id)?.payment_id ?? null
  } catch (error) {
    throw toProviderError('listInvoices', error)
  }
}
