import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { decodeSignedToken, encodeSignedToken } from '../lib/signed-token.js'
import { parseGoogleIdToken, readSession, safeNextPath, startGoogleSignIn } from './auth-service.js'

const CLIENT_ID = 'client-123.apps.googleusercontent.com'
const SECRET = 'test-session-secret'

function idToken(claims: Record<string, unknown>): string {
  const part = (o: object): string => Buffer.from(JSON.stringify(o)).toString('base64url')
  return `${part({ alg: 'RS256' })}.${part(claims)}.sig`
}

const GOOD = { iss: 'https://accounts.google.com', aud: CLIENT_ID, sub: '42', email: 'Ada@Example.com', email_verified: true, name: 'Ada', exp: 4_000_000_000 }

describe('signed tokens', () => {
  it('round-trips and rejects tampering', () => {
    const token = encodeSignedToken(SECRET, { a: 1 })
    expect(decodeSignedToken(SECRET, token)).toEqual({ a: 1 })
    expect(decodeSignedToken('other-secret', token)).toBeNull()
    const [, sig] = token.split('.')
    expect(decodeSignedToken(SECRET, `${Buffer.from('{"a":2}').toString('base64url')}.${sig}`)).toBeNull()
    expect(decodeSignedToken(SECRET, 'garbage')).toBeNull()
  })
})

describe('safeNextPath', () => {
  it('keeps same-site paths and blocks off-site redirects', () => {
    expect(safeNextPath('/account?paid=1')).toBe('/account?paid=1')
    expect(safeNextPath('https://evil.example')).toBe('/account')
    expect(safeNextPath('//evil.example')).toBe('/account')
    expect(safeNextPath('/\\evil.example')).toBe('/account')
    expect(safeNextPath(null)).toBe('/account')
  })
})

describe('parseGoogleIdToken', () => {
  it('accepts a verified account and lower-cases the email', () => {
    expect(parseGoogleIdToken(idToken(GOOD), CLIENT_ID)).toEqual({ sub: '42', email: 'ada@example.com', name: 'Ada', picture: null })
  })

  it('rejects wrong audience, issuer, expiry or unverified email', () => {
    expect(() => parseGoogleIdToken(idToken({ ...GOOD, aud: 'someone-else' }), CLIENT_ID)).toThrow()
    expect(() => parseGoogleIdToken(idToken({ ...GOOD, iss: 'https://evil.example' }), CLIENT_ID)).toThrow()
    expect(() => parseGoogleIdToken(idToken({ ...GOOD, exp: 1 }), CLIENT_ID)).toThrow()
    expect(() => parseGoogleIdToken(idToken({ ...GOOD, email_verified: false }), CLIENT_ID)).toThrow()
  })
})

describe('sessions', () => {
  const saved = { ...process.env }
  beforeEach(() => {
    Object.assign(process.env, { GOOGLE_CLIENT_ID: CLIENT_ID, GOOGLE_CLIENT_SECRET: 'shh', SESSION_SECRET: SECRET, FRONTEND_URL: 'https://site.example' })
  })
  afterEach(() => {
    process.env = { ...saved }
  })

  it('reads a valid session and ignores expired or forged ones', () => {
    const user = { sub: '42', email: 'ada@example.com', name: 'Ada', picture: null }
    expect(readSession(encodeSignedToken(SECRET, { ...user, exp: Date.now() + 60_000 }))).toEqual(user)
    expect(readSession(encodeSignedToken(SECRET, { ...user, exp: Date.now() - 1 }))).toBeNull()
    expect(readSession(encodeSignedToken('forged', { ...user, exp: Date.now() + 60_000 }))).toBeNull()
    expect(readSession(undefined)).toBeNull()
  })

  it('starts sign-in with the site callback and a state cookie bound to the nonce', () => {
    const start = startGoogleSignIn('/pricing')
    const url = new URL(start.url)
    expect(url.searchParams.get('redirect_uri')).toBe('https://site.example/api/auth/google/callback')
    const state = decodeSignedToken(SECRET, start.stateCookie) as { nonce: string; next: string }
    expect(url.searchParams.get('state')).toBe(state.nonce)
    expect(state.next).toBe('/pricing')
  })

  it('treats sign-in as off when not configured', () => {
    delete process.env.GOOGLE_CLIENT_SECRET
    expect(() => startGoogleSignIn(null)).toThrow('not set up')
  })
})
