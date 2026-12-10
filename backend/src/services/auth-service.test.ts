import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { decodeSignedToken, encodeSignedToken } from '../lib/signed-token.js'

vi.mock('../repositories/vyostra-auth-repository.js', () => ({
  exchangeCode: vi.fn(async () => 'id-token'),
  verifyIdToken: vi.fn(async () => ({ sub: '42', email: 'ada@example.com', name: null })),
}))
const repo = await import('../repositories/vyostra-auth-repository.js')
const { completeSignIn, readSession, safeNextPath, startSignIn } = await import('./auth-service.js')

const SECRET = 'test-session-secret'
const ENV = { COGNITO_DOMAIN: 'pool.auth.ap-south-1.amazoncognito.com', COGNITO_CLIENT_ID: 'client123', COGNITO_USER_POOL_ID: 'ap-south-1_abc', SESSION_SECRET: SECRET, FRONTEND_URL: 'https://edits.vyostra.com' }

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

describe('sign-in through the Vyostra account', () => {
  const saved = { ...process.env }
  beforeEach(() => {
    Object.assign(process.env, ENV)
  })
  afterEach(() => {
    process.env = { ...saved }
  })

  it('sends people to the Vyostra Hosted UI with Google and a state bound to the cookie', () => {
    const start = startSignIn('/pricing')
    const url = new URL(start.url)
    expect(url.host).toBe(ENV.COGNITO_DOMAIN)
    expect(url.searchParams.get('identity_provider')).toBe('Google')
    expect(url.searchParams.get('redirect_uri')).toBe('https://edits.vyostra.com/api/auth/callback')
    const state = decodeSignedToken(SECRET, start.stateCookie) as { nonce: string; next: string }
    expect(url.searchParams.get('state')).toBe(state.nonce)
    expect(state.next).toBe('/pricing')
  })

  it('completes sign-in with a verified token and rejects a mismatched state', async () => {
    const start = startSignIn('/account')
    const nonce = new URL(start.url).searchParams.get('state') ?? ''
    const result = await completeSignIn({ code: 'c', state: nonce, stateCookie: start.stateCookie, error: undefined })
    expect(result.next).toBe('/account')
    expect(readSession(result.sessionCookie)).toEqual({ sub: '42', email: 'ada@example.com', name: 'ada@example.com', picture: null })
    await expect(completeSignIn({ code: 'c', state: 'wrong', stateCookie: start.stateCookie, error: undefined })).rejects.toThrow('expired')
    expect(repo.exchangeCode).toHaveBeenCalledTimes(1)
  })

  it('ignores expired or forged sessions', () => {
    const user = { sub: '42', email: 'ada@example.com', name: 'Ada', picture: null }
    expect(readSession(encodeSignedToken(SECRET, { ...user, exp: Date.now() - 1 }))).toBeNull()
    expect(readSession(encodeSignedToken('forged', { ...user, exp: Date.now() + 60_000 }))).toBeNull()
    expect(readSession(undefined)).toBeNull()
  })

  it('treats sign-in as off when not configured', () => {
    delete process.env.COGNITO_CLIENT_ID
    expect(() => startSignIn(null)).toThrow('not set up')
  })
})
