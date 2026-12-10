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
  /** Subscriptions only: end of the paid period (ISO), kept up to date by the reconcile job. */
  periodEnd?: string | null
}

export interface MeResponse {
  signInAvailable: boolean
  user: SessionUser | null
  lifetime: boolean
  plan: ActivePlan | null
  purchases: OwnedPurchase[]
  /** Viewer country from CloudFront, so the site picks INR (Razorpay) for India like Orion does. */
  country: string | null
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

export interface SubscriptionState {
  lifecycle: SubscriptionLifecycle
  paidCount: number
  /** End of the current billing period (ISO), from Razorpay's current_end. */
  periodEnd: string | null
}

export interface ReconcileSummary {
  confirmed: number
  ended: number
  abandoned: number
  failed: number
}

/** A running subscription as the site and the app see it (Orion's `plan` on /me). */
export interface ActivePlan {
  plan: 'monthly' | 'yearly'
  status: 'active' | 'cancelled'
  /** When the paid period ends (ISO), or null until Razorpay reports it. */
  periodEnd: string | null
}

/** What one Vyostra account may use: Lifetime, a running plan, or neither. */
export interface Entitlement {
  email: string
  lifetime: boolean
  plan: ActivePlan | null
  /** True when the account may download and run Vyostra Edits right now. */
  active: boolean
}

export type DeviceStatus = 'pending' | 'approved' | 'denied'

/** One install or app sign-in waiting for approval in the browser. */
export interface DeviceRequest {
  userCode: string
  secretHash: string
  status: DeviceStatus
  createdAt: string
  expiresAt: number
  email: string | null
  /** The access token, kept only between approval and the client's next poll. */
  pendingToken: string | null
}

export interface DeviceStart {
  /** Opaque value the client polls with: `<userCode>.<secret>`. */
  code: string
  userCode: string
  approveUrl: string
  expiresIn: number
  interval: number
}

export type DevicePoll = { status: 'pending' } | { status: 'approved'; token: string }

/** The approve page's view of a request. */
export interface DeviceView {
  userCode: string
  status: DeviceStatus | 'expired'
  owner: boolean
  email: string
}

export interface AccessTokenRecord {
  tokenHash: string
  email: string
  source: 'device' | 'personal'
  createdAt: string
}

export interface ReleaseFile {
  name: string
  size: number
  /** Object key in the releases bucket. */
  key: string
}

export interface ReleaseManifest {
  version: string
  tag: string
  edition: 'desktop' | 'mcp'
  published: string
  files: ReleaseFile[]
}

/** The manifest as served: each file's url points at the gated download route. */
export interface PublicRelease extends Omit<ReleaseManifest, 'files'> {
  files: Array<{ name: string; size: number; url: string }>
}

/** One runnable folder of the engine (a pack or a style engine), stored as its own zip. */
export interface McpBundle {
  name: string
  path: string
  size: number
  key: string
}

/** latest-mcp-server.json: the subscriber MCP, its engine text and its runnable folders. */
export interface McpManifest {
  version: string
  engineVersion: string
  published: string
  server: { key: string; size: number }
  content: { key: string }
  bundles: McpBundle[]
}

export interface PublicMcpRelease {
  version: string
  engineVersion: string
  published: string
  size: number
}
