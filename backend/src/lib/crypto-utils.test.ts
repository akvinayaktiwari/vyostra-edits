import crypto from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { generateLicenseKey, isValidHmac } from './crypto-utils.js'

describe('isValidHmac', () => {
  const sign = (payload: string): string => crypto.createHmac('sha256', 'secret').update(payload).digest('hex')

  it('accepts a correct signature', () => {
    expect(isValidHmac('secret', 'order_1|pay_1', sign('order_1|pay_1'))).toBe(true)
  })

  it('rejects a tampered payload, wrong length or non-hex signature', () => {
    expect(isValidHmac('secret', 'order_1|pay_2', sign('order_1|pay_1'))).toBe(false)
    expect(isValidHmac('secret', 'x', 'abcd')).toBe(false)
    expect(isValidHmac('secret', 'x', 'zz'.repeat(32))).toBe(false)
  })
})

describe('generateLicenseKey', () => {
  it('has the VYO-XXXX-XXXX-XXXX shape', () => {
    expect(generateLicenseKey()).toMatch(/^VYO-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/)
  })
})
