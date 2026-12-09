import crypto from 'node:crypto'

// Compact HMAC-signed tokens ("<base64url json>.<base64url sig>") for cookies.
// Integrity only: payloads are readable, so never put secrets in them.

function sign(secret: string, body: string): string {
  return crypto.createHmac('sha256', secret).update(body).digest('base64url')
}

export function encodeSignedToken(secret: string, payload: object): string {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${body}.${sign(secret, body)}`
}

/** Returns the parsed payload when the signature matches, otherwise null. Never throws on bad input. */
export function decodeSignedToken(secret: string, token: string): unknown {
  const [body, signature, extra] = token.split('.')
  if (!body || !signature || extra !== undefined) return null
  const expected = Buffer.from(sign(secret, body))
  const received = Buffer.from(signature)
  if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) return null
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as unknown
  } catch (error) {
    console.warn('[signed-token] signature matched but payload was not JSON', error)
    return null
  }
}

export function randomNonce(): string {
  return crypto.randomBytes(16).toString('base64url')
}
