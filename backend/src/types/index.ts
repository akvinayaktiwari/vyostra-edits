export type PlanId = 'monthly' | 'yearly' | 'lifetime'
export type Currency = 'USD' | 'INR'
export type PurchaseKind = 'order' | 'subscription'
export type PurchaseStatus = 'created' | 'paid' | 'cancelled'

/** Prices are in major units (dollars / rupees). Convert at the Razorpay boundary. */
export interface Price {
  USD: number
  INR: number
}

export interface LifetimeTier {
  /** How many lifetime licences sell at this price. null = unlimited (full price). */
  capacity: number | null
  price: Price
}

export interface LifetimeOffer {
  price: Price
  fullPrice: Price
  nextPrice: Price | null
  soldCount: number
  /** Slots sold inside the current tier, and its size. null size = full price tier. */
  soldInTier: number
  tierCapacity: number | null
  slotsLeft: number | null
}

export interface PricingSnapshot {
  monthly: Price
  yearly: Price
  lifetime: LifetimeOffer
}

export interface CheckoutRequest {
  plan: PlanId
  currency: Currency
  email: string
}

export interface OrderSession {
  kind: 'order'
  plan: PlanId
  keyId: string
  orderId: string
  amountMinor: number
  currency: Currency
}

export interface SubscriptionSession {
  kind: 'subscription'
  plan: PlanId
  keyId: string
  subscriptionId: string
}

export type CheckoutSession = OrderSession | SubscriptionSession

export interface VerifyRequest {
  kind: PurchaseKind
  providerId: string
  paymentId: string
  signature: string
}

export interface VerifyResult {
  plan: PlanId
  licenseKey: string
  email: string
}

export interface PurchaseRecord {
  providerId: string
  kind: PurchaseKind
  plan: PlanId
  currency: Currency
  amountMinor: number
  email: string
  status: PurchaseStatus
  licenseKey: string
  createdAt: string
  paidAt?: string
  paymentId?: string
}

export interface RazorpayOrder {
  id: string
  amount: number
  currency: string
}

export interface RazorpaySubscriptionRef {
  id: string
  status: string
}

/** Only the webhook fields this app reads. Every field is treated as possibly absent. */
export interface RazorpayWebhookEvent {
  event: string
  payload: {
    payment?: { entity?: { id?: string; order_id?: string | null } }
    order?: { entity?: { id?: string } }
    subscription?: { entity?: { id?: string } }
  }
}
