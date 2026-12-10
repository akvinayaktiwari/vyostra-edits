import type { DeviceView, MeResponse, PublicRelease } from '../types/account'
import type { ApiResult, CheckoutSession, PlanId, PricingSnapshot, VerifyResult } from '../types/pricing'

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

export function startCheckout(plan: PlanId, email: string): Promise<ApiResult<CheckoutSession>> {
  return request<CheckoutSession>('/api/checkout', { method: 'POST', body: JSON.stringify({ plan, email }) })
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

export function fetchMe(): Promise<ApiResult<MeResponse>> {
  return request<MeResponse>('/api/me', { cache: 'no-store' })
}

export function signOut(): Promise<ApiResult<{ signedOut: boolean }>> {
  return request<{ signedOut: boolean }>('/api/auth/logout', { method: 'POST' })
}

/** Full-page navigation target that starts sign-in with the Vyostra account (Google) and returns to `next`. */
export function signInUrl(next: string): string {
  return `${API_URL}/api/auth/start?next=${encodeURIComponent(next)}`
}

export function fetchDevice(userCode: string): Promise<ApiResult<DeviceView>> {
  return request<DeviceView>(`/api/download/device/${encodeURIComponent(userCode)}`, { cache: 'no-store' })
}

export function decideDevice(userCode: string, approve: boolean): Promise<ApiResult<DeviceView>> {
  const action = approve ? 'approve' : 'deny'
  return request<DeviceView>(`/api/download/device/${encodeURIComponent(userCode)}/${action}`, { method: 'POST' })
}

export function createInstallToken(): Promise<ApiResult<{ token: string }>> {
  return request<{ token: string }>('/api/download/token', { method: 'POST' })
}

export function fetchLatestRelease(edition: 'mcp' | 'desktop'): Promise<ApiResult<PublicRelease>> {
  return request<PublicRelease>(`/api/download/latest?edition=${edition}`, { cache: 'no-store' })
}
