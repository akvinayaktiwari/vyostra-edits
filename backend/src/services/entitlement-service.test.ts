import { describe, expect, it } from 'vitest'
import { entitlementFrom } from './entitlement-service.js'
import type { OwnedPurchase } from '../types/index.js'

const NOW = Date.parse('2026-12-10T12:00:00Z')
const buy = (over: Partial<OwnedPurchase>): OwnedPurchase => ({
  providerId: 'p', plan: 'monthly', licenseKey: 'VYO-1', status: 'paid', paidAt: '2026-12-01T00:00:00Z', periodEnd: null, ...over,
})

describe('entitlementFrom', () => {
  it('gives nothing without purchases', () => {
    expect(entitlementFrom('a@b.co', [], NOW)).toEqual({ email: 'a@b.co', lifetime: false, plan: null, active: false })
  })

  it('Lifetime wins and hides any plan', () => {
    const e = entitlementFrom('a@b.co', [buy({ plan: 'lifetime' }), buy({ plan: 'yearly' })], NOW)
    expect(e).toMatchObject({ lifetime: true, plan: null, active: true })
  })

  it('a paid plan inside its period is active', () => {
    const e = entitlementFrom('a@b.co', [buy({ periodEnd: '2027-01-01T00:00:00Z' })], NOW)
    expect(e.plan).toEqual({ plan: 'monthly', status: 'active', periodEnd: '2027-01-01T00:00:00Z' })
  })

  it('a cancelled plan keeps access until its period ends, then loses it', () => {
    const cancelled = buy({ status: 'cancelled', periodEnd: '2026-12-20T00:00:00Z' })
    expect(entitlementFrom('a@b.co', [cancelled], NOW).plan?.status).toBe('cancelled')
    expect(entitlementFrom('a@b.co', [cancelled], Date.parse('2026-12-21T00:00:00Z')).active).toBe(false)
  })

  it('an unpaid checkout gives nothing', () => {
    expect(entitlementFrom('a@b.co', [buy({ plan: 'lifetime', status: 'created' })], NOW).active).toBe(false)
  })
})
