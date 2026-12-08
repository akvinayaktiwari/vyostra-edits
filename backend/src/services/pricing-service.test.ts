import { describe, expect, it, vi } from 'vitest'

vi.mock('../repositories/purchase-repository.js', () => ({ getLifetimeSoldCount: async () => 0 }))
const { resolveLifetimeOffer, amountMinorFor } = await import('./pricing-service.js')

describe('resolveLifetimeOffer', () => {
  it('starts at the first launch price', () => {
    const offer = resolveLifetimeOffer(0)
    expect(offer.price.USD).toBe(29)
    expect(offer.slotsLeft).toBe(260)
    expect(offer.nextPrice?.USD).toBe(39)
  })

  it('moves to the next tier when a tier sells out', () => {
    expect(resolveLifetimeOffer(259).price.USD).toBe(29)
    expect(resolveLifetimeOffer(260).price.USD).toBe(39)
    expect(resolveLifetimeOffer(310).price.USD).toBe(49)
    expect(resolveLifetimeOffer(360).price.USD).toBe(79)
  })

  it('settles at full price with unlimited slots', () => {
    const offer = resolveLifetimeOffer(460)
    expect(offer.price.USD).toBe(99)
    expect(offer.slotsLeft).toBeNull()
    expect(offer.nextPrice).toBeNull()
  })

  it('prices in minor units server-side', () => {
    const snapshot = { monthly: { USD: 29, INR: 2499 }, yearly: { USD: 99, INR: 8299 }, lifetime: resolveLifetimeOffer(0) }
    expect(amountMinorFor('lifetime', 'INR', snapshot)).toBe(249900)
    expect(amountMinorFor('monthly', 'USD', snapshot)).toBe(2900)
  })
})
