import crypto from 'node:crypto'

/**
 * Constant-time HMAC-SHA256 check. Razorpay's own validateWebhookSignature uses
 * plain `===`, which leaks timing on a payment auth check.
 */
export function isValidHmac(secret: string, payload: string, signatureHex: string): boolean {
  const expected = crypto.createHmac('sha256', secret).update(payload).digest()
  if (!/^[0-9a-f]+$/i.test(signatureHex)) return false
  const received = Buffer.from(signatureHex, 'hex')
  if (received.length !== expected.length) return false
  return crypto.timingSafeEqual(expected, received)
}

const LICENSE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** VYO-XXXX-XXXX-XXXX, no ambiguous characters (0/O, 1/I). */
export function generateLicenseKey(): string {
  const bytes = crypto.randomBytes(12)
  const chars = [...bytes].map((b) => LICENSE_ALPHABET[b % LICENSE_ALPHABET.length])
  const groups = [chars.slice(0, 4), chars.slice(4, 8), chars.slice(8, 12)].map((g) => g.join(''))
  return `VYO-${groups.join('-')}`
}
