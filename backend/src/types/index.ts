export type PlanId = 'monthly' | 'yearly' | 'lifetime'
export type Currency = 'USD' | 'INR'
export type PurchaseKind = 'order' | 'subscription'
export type PurchaseStatus = 'created' | 'paid' | 'cancelled'

/** A price in whole US dollars. Converted to cents at the Razorpay boundary. */
export type Price = number

export interface LifetimeTier {
  /** How many lifetime licences sell at this price. null = unlimited (full price). */
  capacity: number | null
  price: Price
  /** The same tier charged in whole rupees to buyers in India (UPI and RuPay need INR). */
  priceInr: number
}

export interface LifetimeOffer {
  price: Price
  /** Whole rupees charged instead of `price` when the buyer is in India. Display stays in USD. */
  priceInr: number
  fullPrice: Price
  nextPrice: Price | null
  soldCount: number
  /** Slots sold inside the current tier, and its size. null size = full price tier. */
  soldInTier: number
  tierCapacity: number | null
  slotsLeft: number | null
}

/** The launch offer window. `endsAt` drives the "Offer ends in" countdown. */
export interface LaunchWindow {
  active: boolean
  endsAt: string | null
}

/** Where the visitor is, from CloudFront's viewer-country header, and what lifetime is charged in. */
export interface BuyerRegion {
  country: string | null
  lifetimeCurrency: Currency
}

export interface PricingSnapshot {
  monthly: Price
  yearly: Price
  lifetime: LifetimeOffer
  launch: LaunchWindow
  region: BuyerRegion
}

/** A server-decided charge, in the currency's minor unit (cents or paise). */
export interface Charge {
  amountMinor: number
  currency: Currency
}

export interface CheckoutRequest {
  plan: PlanId
  email: string
}

export interface OrderSession {
  kind: 'order'
  plan: PlanId
  keyId: string
  orderId: string
  amountMinor: number
  currency: Currency
  /** The USD price shown on the site, for the checkout description when charged in INR. */
  usd: Price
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

/** The signed-in Vyostra account. Stored only inside the signed session cookie. */
export interface SessionUser {
  sub: string
  email: string
  name: string
  picture: string | null
}

/** Session cookie payload: the user plus an absolute expiry (ms since epoch). */
export interface SessionClaims extends SessionUser {
  exp: number
}

/** Short-lived OAuth state cookie payload, binding the callback to the browser that started it. */
export interface OAuthState {
  nonce: string
  next: string
  exp: number
}

/** A paid purchase, listed on the Account page. */
export interface OwnedPurchase {
  providerId: string
  plan: PlanId
  licenseKey: string
  status: PurchaseStatus
  paidAt: string | null
}

export interface MeResponse {
  signInAvailable: boolean
  user: SessionUser | null
  lifetime: boolean
  purchases: OwnedPurchase[]
}

export interface SignInStart {
  url: string
  stateCookie: string
}

export interface SignInResult {
  sessionCookie: string
  next: string
}

/** An unpaid checkout the reconcile job still asks Razorpay about (no webhook needed). */
export interface PendingCheckout {
  providerId: string
  kind: PurchaseKind
  createdAt: string
}

export type SubscriptionLifecycle = 'pending' | 'live' | 'ended'

export interface ReconcileSummary {
  confirmed: number
  ended: number
  abandoned: number
  failed: number
}
