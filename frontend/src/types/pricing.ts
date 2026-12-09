// Mirrors backend/src/types/index.ts. Keep in sync. All prices are whole US dollars.
export type PlanId = 'monthly' | 'yearly' | 'lifetime'

export type Currency = 'USD' | 'INR'

export interface LifetimeOffer {
  price: number
  /** Whole rupees charged instead of `price` for buyers in India. */
  priceInr: number
  fullPrice: number
  nextPrice: number | null
  soldCount: number
  soldInTier: number
  tierCapacity: number | null
  slotsLeft: number | null
}

export interface LaunchWindow {
  active: boolean
  endsAt: string | null
}

export interface BuyerRegion {
  country: string | null
  lifetimeCurrency: Currency
}

export interface PricingSnapshot {
  monthly: number
  yearly: number
  lifetime: LifetimeOffer
  launch: LaunchWindow
  region: BuyerRegion
}

export type CheckoutSession =
  | { kind: 'order'; plan: PlanId; keyId: string; orderId: string; amountMinor: number; currency: Currency; usd: number }
  | { kind: 'subscription'; plan: PlanId; keyId: string; subscriptionId: string }

export interface VerifyResult {
  plan: PlanId
  licenseKey: string
  email: string
}

export type ApiResult<T> = { success: true; data: T } | { success: false; code: string; error: string }
