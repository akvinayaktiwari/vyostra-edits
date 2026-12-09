// Mirrors backend/src/types/index.ts (SessionUser, OwnedPurchase, MeResponse). Keep in sync.
import type { PlanId } from './pricing'

export interface SessionUser {
  sub: string
  email: string
  name: string
  picture: string | null
}

export interface OwnedPurchase {
  providerId: string
  plan: PlanId
  licenseKey: string
  status: 'created' | 'paid' | 'cancelled'
  paidAt: string | null
}

export interface MeResponse {
  signInAvailable: boolean
  user: SessionUser | null
  lifetime: boolean
  purchases: OwnedPurchase[]
}
