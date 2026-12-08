import type { LifetimeTier, Price } from '../types/index.js'

// Prices live in code (not env) because they are product decisions, not
// environment-specific values. Razorpay subscription PLANS must be created in the
// dashboard with the same amounts as MONTHLY_PRICE / YEARLY_PRICE below.

export const MONTHLY_PRICE: Price = { USD: 29, INR: 2499 }
export const YEARLY_PRICE: Price = { USD: 99, INR: 8299 }

/** Launch ladder: each tier sells `capacity` licences, then the next price applies. */
export const LIFETIME_TIERS: readonly LifetimeTier[] = [
  { capacity: 260, price: { USD: 29, INR: 2499 } },
  { capacity: 50, price: { USD: 39, INR: 3299 } },
  { capacity: 50, price: { USD: 49, INR: 4199 } },
  { capacity: 100, price: { USD: 79, INR: 6699 } },
  { capacity: null, price: { USD: 99, INR: 8299 } },
]

export const LIFETIME_FULL_PRICE: Price = { USD: 99, INR: 8299 }

export const PRODUCT_NAME = 'Vyostra Edits'
