import { CognitoJwtVerifier } from 'aws-jwt-verify'
import { AppError } from '../lib/errors.js'

// Talks to the shared Vyostra Cognito user pool: code exchange at the Hosted UI, then ID-token verification
// against the pool's published signing keys. The app client is public (no secret), like vyostra.com's.

export interface VyostraPool {
  domain: string
  clientId: string
  userPoolId: string
}

export interface VerifiedIdentity {
  sub: string
  email: string
  name: string | null
}

const verifiers = new Map<string, ReturnType<typeof CognitoJwtVerifier.create>>()

function verifierFor(pool: VyostraPool): ReturnType<typeof CognitoJwtVerifier.create> {
  const key = `${pool.userPoolId}:${pool.clientId}`
  const existing = verifiers.get(key)
  if (existing) return existing
  const created = CognitoJwtVerifier.create({ userPoolId: pool.userPoolId, clientId: pool.clientId, tokenUse: 'id' })
  verifiers.set(key, created)
  return created
}

export async function exchangeCode(pool: VyostraPool, code: string, redirectUri: string): Promise<string> {
  const body = new URLSearchParams({ grant_type: 'authorization_code', client_id: pool.clientId, redirect_uri: redirectUri, code })
  let res: Response
  try {
    res = await fetch(`https://${pool.domain}/oauth2/token`, { method: 'POST', body, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
  } catch (error) {
    console.error('[vyostra-auth] token endpoint unreachable', error)
    throw new AppError('PROVIDER_ERROR', 'Vyostra sign-in is unreachable right now. Try again.')
  }
  const json: unknown = await res.json().catch(() => null)
  const idToken = typeof json === 'object' && json !== null && 'id_token' in json ? json.id_token : null
  if (!res.ok || typeof idToken !== 'string') {
    console.error('[vyostra-auth] code exchange failed', { status: res.status, body: json })
    throw new AppError('UNAUTHENTICATED', 'Vyostra could not sign you in. Try again.')
  }
  return idToken
}

export async function verifyIdToken(pool: VyostraPool, idToken: string): Promise<VerifiedIdentity> {
  try {
    const payload = await verifierFor(pool).verify(idToken)
    const email = typeof payload.email === 'string' ? payload.email.toLowerCase() : null
    if (!email) throw new Error('ID token has no email claim')
    return { sub: payload.sub, email, name: typeof payload.name === 'string' ? payload.name : null }
  } catch (error) {
    console.error('[vyostra-auth] ID token rejected', error)
    throw new AppError('UNAUTHENTICATED', 'Vyostra could not confirm this account. Try again.')
  }
}
