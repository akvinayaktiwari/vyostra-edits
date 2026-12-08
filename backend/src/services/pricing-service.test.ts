import { describe, expect, it, vi } from 'vitest'

vi.mock('../repositories/purchase-repository.js', () => ({ getLifetimeSoldCount: async () => 0 }))
const { resolveLifetimeOffer, amountMinorFor } = await import('./pricing-service.js')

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
