import { describe, expect, it, vi } from 'vitest'

vi.mock('../repositories/purchase-repository.js', () => ({ getLifetimeSoldCount: async () => 0 }))
const { resolveLifetimeOffer, amountMinorFor, resolveLaunchWindow, resolveRegion, lifetimeChargeFor } = await import('./pricing-service.js')

describe('resolveLifetimeOffer', () => {
  it('starts at the first launch price', () => {
    const offer = resolveLifetimeOffer(0)
    expect(offer.price).toBe(29)
    expect(offer.slotsLeft).toBe(540)
    expect(offer.nextPrice).toBe(39)
  })

  it('moves to the next tier when a tier sells out', () => {
    expect(resolveLifetimeOffer(539).price).toBe(29)
    expect(resolveLifetimeOffer(540).price).toBe(39)
    expect(resolveLifetimeOffer(590).price).toBe(49)
    expect(resolveLifetimeOffer(640).price).toBe(79)
  })

  it('settles at full price with unlimited slots', () => {
    const offer = resolveLifetimeOffer(740)
    expect(offer.price).toBe(99)
    expect(offer.slotsLeft).toBeNull()
    expect(offer.nextPrice).toBeNull()
  })

  it('prices in cents server-side', () => {
    const snapshot = { monthly: 29, yearly: 99, lifetime: resolveLifetimeOffer(0) }
    expect(amountMinorFor('lifetime', snapshot)).toBe(2900)
    expect(amountMinorFor('yearly', snapshot)).toBe(9900)
  })
})

describe('resolveLaunchWindow', () => {
  const now = new Date('2026-12-09T12:00:00Z')

  it('is active before the deadline and ends after it', () => {
    expect(resolveLaunchWindow('2026-12-10T00:00:00Z', now)).toEqual({ active: true, endsAt: '2026-12-10T00:00:00.000Z' })
    expect(resolveLaunchWindow('2026-12-09T11:59:59Z', now).active).toBe(false)
  })

  it('has no countdown when unset or invalid', () => {
    expect(resolveLaunchWindow(null, now)).toEqual({ active: false, endsAt: null })
    expect(resolveLaunchWindow('next tuesday', now)).toEqual({ active: false, endsAt: null })
  })
})

describe('resolveRegion and lifetimeChargeFor', () => {
  const base = { monthly: 29, yearly: 99, lifetime: resolveLifetimeOffer(0), launch: { active: false, endsAt: null } }

  it('charges India in rupees and everyone else in dollars', () => {
    expect(resolveRegion('in')).toEqual({ country: 'IN', lifetimeCurrency: 'INR' })
    expect(resolveRegion('US')).toEqual({ country: 'US', lifetimeCurrency: 'USD' })
    expect(lifetimeChargeFor({ ...base, region: resolveRegion('IN') })).toEqual({ amountMinor: 249900, currency: 'INR' })
    expect(lifetimeChargeFor({ ...base, region: resolveRegion('DE') })).toEqual({ amountMinor: 2900, currency: 'USD' })
  })

  it('falls back to dollars when the country is missing or malformed', () => {
    expect(resolveRegion(null)).toEqual({ country: null, lifetimeCurrency: 'USD' })
    expect(resolveRegion('XX1')).toEqual({ country: null, lifetimeCurrency: 'USD' })
  })
})
