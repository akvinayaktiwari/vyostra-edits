import type { Currency, LifetimeTier, Price } from '../types/index.js'

// Prices live in code (not env) because they are product decisions, not
// environment-specific values. Razorpay subscription PLANS must be created in the
// dashboard (in USD) with the same amounts as MONTHLY_PRICE / YEARLY_PRICE.

export const CURRENCY: Currency = 'USD'

/** Countries charged in INR for lifetime orders, so UPI, RuPay and netbanking work. */
export const INR_COUNTRIES: readonly string[] = ['IN']

export const MONTHLY_PRICE: Price = 29
export const YEARLY_PRICE: Price = 99

/** Launch ladder: each tier sells `capacity` licences, then the next price applies. */
export const LIFETIME_TIERS: readonly LifetimeTier[] = [
  { capacity: 540, price: 29, priceInr: 2499 },
  { capacity: 50, price: 39, priceInr: 3299 },
  { capacity: 50, price: 49, priceInr: 4199 },
  { capacity: 100, price: 79, priceInr: 6699 },
  { capacity: null, price: 99, priceInr: 8499 },
]

export const LIFETIME_FULL_PRICE: Price = 99
