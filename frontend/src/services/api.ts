import type { ApiResult, CheckoutSession, Currency, PlanId, PricingSnapshot, VerifyResult } from '../types/pricing'

const API_URL: string = import.meta.env.VITE_API_URL ?? ''

async function request<T>(path: string, init?: RequestInit): Promise<ApiResult<T>> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  const body: unknown = await res.json().catch(() => null)
  if (typeof body !== 'object' || body === null || !('success' in body)) {
    return { success: false, code: 'BAD_RESPONSE', error: `Unexpected response (HTTP ${res.status}).` }
  }
  return body as ApiResult<T>
}

export function fetchPricing(): Promise<ApiResult<PricingSnapshot>> {
  return request<PricingSnapshot>('/api/pricing')
}

export function startCheckout(plan: PlanId, currency: Currency, email: string): Promise<ApiResult<CheckoutSession>> {
  return request<CheckoutSession>('/api/checkout', { method: 'POST', body: JSON.stringify({ plan, currency, email }) })
}

export interface VerifyPayload {
  kind: CheckoutSession['kind']
  providerId: string
  paymentId: string
  signature: string
}

export function verifyCheckout(payload: VerifyPayload): Promise<ApiResult<VerifyResult>> {
  return request<VerifyResult>('/api/checkout/verify', { method: 'POST', body: JSON.stringify(payload) })
}
