// Mirrors backend/src/types/index.ts. Keep in sync. All prices are whole US dollars.
export type PlanId = 'monthly' | 'yearly' | 'lifetime'

export interface LifetimeOffer {
  price: number
  fullPrice: number
  nextPrice: number | null
  soldCount: number
  soldInTier: number
  tierCapacity: number | null
  slotsLeft: number | null
}

export interface PricingSnapshot {
  monthly: number
  yearly: number
  lifetime: LifetimeOffer
}

export type CheckoutSession =
  | { kind: 'order'; plan: PlanId; keyId: string; orderId: string; amountMinor: number; currency: 'USD' }
  | { kind: 'subscription'; plan: PlanId; keyId: string; subscriptionId: string }

export interface VerifyResult {
  plan: PlanId
  licenseKey: string
  email: string
}

export type ApiResult<T> = { success: true; data: T } | { success: false; code: string; error: string }
