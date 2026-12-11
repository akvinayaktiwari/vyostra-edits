// Conversion events sent to GA4 and the Meta Pixel together, so the two never drift apart.
// The purchase uses the Razorpay payment id as GA4's transaction_id and as the Pixel's eventID.

import type { PlanId } from '../types/pricing'
import { campaignParams, trackEvent } from './analytics'
import { trackPixel } from './meta-pixel'
import { claimTransaction } from './purchase-memory'

export interface PlanAmount {
  plan: PlanId
  value: number
  currency: string
}

export interface PurchaseDetails extends PlanAmount {
  transactionId: string
}

function planItems(amount: PlanAmount): ReadonlyArray<Record<string, string | number>> {
  return [{ item_id: amount.plan, item_name: `Vyostra Edits ${amount.plan}`, price: amount.value, quantity: 1 }]
}

export function trackBeginCheckout(amount: PlanAmount): void {
  trackEvent('begin_checkout', { value: amount.value, currency: amount.currency, items: planItems(amount) })
  trackPixel('InitiateCheckout', { content_name: `Vyostra Edits ${amount.plan}`, value: amount.value, currency: amount.currency })
}

/** Fires once per transaction on this device, even if the success screen is shown again. */
export function trackPurchase(purchase: PurchaseDetails): void {
  if (!claimTransaction(purchase.transactionId)) return
  trackEvent('purchase', { transaction_id: purchase.transactionId, value: purchase.value, currency: purchase.currency, items: planItems(purchase), ...campaignParams() })
  trackPixel('Purchase', { value: purchase.value, currency: purchase.currency, content_name: `Vyostra Edits ${purchase.plan}`, content_type: 'product' }, purchase.transactionId)
}
