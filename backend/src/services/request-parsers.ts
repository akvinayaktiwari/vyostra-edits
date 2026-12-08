import { AppError } from '../lib/errors.js'
import type { CheckoutRequest, Currency, PlanId, PurchaseKind, VerifyRequest } from '../types/index.js'

const PLANS: readonly PlanId[] = ['monthly', 'yearly', 'lifetime']
const CURRENCIES: readonly Currency[] = ['USD', 'INR']
const KINDS: readonly PurchaseKind[] = ['order', 'subscription']
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function asRecord(body: unknown): Record<string, unknown> {
  if (typeof body !== 'object' || body === null) throw new AppError('BAD_REQUEST', 'Expected a JSON object.')
  return body as Record<string, unknown>
}

function readString(record: Record<string, unknown>, field: string): string {
  const value = record[field]
  if (typeof value !== 'string' || value.trim() === '') {
    throw new AppError('BAD_REQUEST', `"${field}" is required.`)
  }
  return value.trim()
}

function oneOf<T extends string>(value: string, allowed: readonly T[], field: string): T {
  const match = allowed.find((option) => option === value)
  if (!match) throw new AppError('BAD_REQUEST', `"${field}" must be one of ${allowed.join(', ')}.`)
  return match
}

export function parseCheckoutRequest(body: unknown): CheckoutRequest {
  const record = asRecord(body)
  const email = readString(record, 'email').toLowerCase()
  if (!EMAIL_PATTERN.test(email)) throw new AppError('BAD_REQUEST', 'Enter a valid email address.')
  return {
    plan: oneOf(readString(record, 'plan'), PLANS, 'plan'),
    currency: oneOf(readString(record, 'currency'), CURRENCIES, 'currency'),
    email,
  }
}

export function parseVerifyRequest(body: unknown): VerifyRequest {
  const record = asRecord(body)
  return {
    kind: oneOf(readString(record, 'kind'), KINDS, 'kind'),
    providerId: readString(record, 'providerId'),
    paymentId: readString(record, 'paymentId'),
    signature: readString(record, 'signature'),
  }
}
