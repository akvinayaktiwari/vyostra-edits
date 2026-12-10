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

/** Hex SHA-256. Tokens and device secrets are stored only as this hash, never in plain text. */
export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex')
}

/** 32 random bytes, base64url: unguessable secrets for tokens and device polling. */
export function randomSecret(): string {
  return crypto.randomBytes(32).toString('base64url')
}

/** A short human code from a fixed alphabet, grouped as XXXX-XXXX. */
export function randomUserCode(alphabet: string): string {
  const chars = [...crypto.randomBytes(8)].map((b) => alphabet[b % alphabet.length])
  return `${chars.slice(0, 4).join('')}-${chars.slice(4).join('')}`
}

/** Constant-time equality of two hex digests of the same length. */
export function sameDigest(a: string, b: string): boolean {
  const left = Buffer.from(a, 'hex')
  const right = Buffer.from(b, 'hex')
  return left.length === right.length && left.length > 0 && crypto.timingSafeEqual(left, right)
}
