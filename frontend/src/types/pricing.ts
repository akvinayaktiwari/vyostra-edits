// Mirrors backend/src/types/index.ts. Keep in sync.
export type PlanId = 'monthly' | 'yearly' | 'lifetime'
export type Currency = 'USD' | 'INR'

export interface Price {
  USD: number
  INR: number
}

export interface LifetimeOffer {
  price: Price
  fullPrice: Price
  nextPrice: Price | null
  soldCount: number
  soldInTier: number
  tierCapacity: number | null
  slotsLeft: number | null
}

export interface PricingSnapshot {
  monthly: Price
  yearly: Price
  lifetime: LifetimeOffer
}

export type CheckoutSession =
  | { kind: 'order'; plan: PlanId; keyId: string; orderId: string; amountMinor: number; currency: Currency }
  | { kind: 'subscription'; plan: PlanId; keyId: string; subscriptionId: string }

export interface VerifyResult {
  plan: PlanId
  licenseKey: string
  email: string
}

export type ApiResult<T> = { success: true; data: T } | { success: false; code: string; error: string }
