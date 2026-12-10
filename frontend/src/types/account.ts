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
  periodEnd?: string | null
}

export interface ActivePlan {
  plan: 'monthly' | 'yearly'
  status: 'active' | 'cancelled'
  periodEnd: string | null
}

export interface MeResponse {
  signInAvailable: boolean
  user: SessionUser | null
  lifetime: boolean
  plan: ActivePlan | null
  purchases: OwnedPurchase[]
  country: string | null
}

// Mirrors DeviceView / PublicRelease in the backend types.
export interface DeviceView {
  userCode: string
  status: 'pending' | 'approved' | 'denied' | 'expired'
  owner: boolean
  email: string
}

export interface PublicRelease {
  version: string
  tag: string
  edition: 'desktop' | 'mcp'
  published: string
  files: Array<{ name: string; size: number; url: string }>
}
