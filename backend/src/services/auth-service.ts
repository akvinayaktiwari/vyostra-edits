import { optionalEnv } from '../lib/env.js'
import { AppError } from '../lib/errors.js'
import {
  CALLBACK_PATH, DEFAULT_AFTER_SIGN_IN, GOOGLE_AUTH_URL, GOOGLE_ISSUERS, OAUTH_STATE_TTL_MS, SESSION_TTL_MS,
} from '../lib/session-config.js'
import { decodeSignedToken, encodeSignedToken, randomNonce } from '../lib/signed-token.js'
import * as googleOAuthRepository from '../repositories/google-oauth-repository.js'
import type { GoogleIdClaims, OAuthState, SessionClaims, SessionUser, SignInResult, SignInStart } from '../types/index.js'

interface GoogleConfig {
  clientId: string
  clientSecret: string
  sessionSecret: string
  redirectUri: string
}

/** Sign-in is available only when every value is configured; otherwise the site hides the button. */
export function googleConfig(): GoogleConfig | null {
  const clientId = optionalEnv('GOOGLE_CLIENT_ID')
  const clientSecret = optionalEnv('GOOGLE_CLIENT_SECRET')
  const sessionSecret = optionalEnv('SESSION_SECRET')
  const siteUrl = optionalEnv('FRONTEND_URL')
  if (!clientId || !clientSecret || !sessionSecret || !siteUrl) return null
  return { clientId, clientSecret, sessionSecret, redirectUri: `${siteUrl.replace(/\/$/, '')}${CALLBACK_PATH}` }
}

function requireGoogleConfig(): GoogleConfig {
  const config = googleConfig()
  if (!config) throw new AppError('CONFIG_ERROR', 'Google sign-in is not set up yet.')
  return config
}

/** Pure: only same-site paths are allowed after sign-in, so the callback can't redirect off-site. */
export function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return DEFAULT_AFTER_SIGN_IN
  return next
}

export function startGoogleSignIn(next: string | null): SignInStart {
  const config = requireGoogleConfig()
  const state: OAuthState = { nonce: randomNonce(), next: safeNextPath(next), exp: Date.now() + OAUTH_STATE_TTL_MS }
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state: state.nonce,
    prompt: 'select_account',
  })
  return { url: `${GOOGLE_AUTH_URL}?${params.toString()}`, stateCookie: encodeSignedToken(config.sessionSecret, state) }
}

function readState(secret: string, cookie: string | undefined): OAuthState | null {
  const value = cookie ? decodeSignedToken(secret, cookie) : null
  if (typeof value !== 'object' || value === null) return null
  const state = value as Partial<OAuthState>
  if (typeof state.nonce !== 'string' || typeof state.next !== 'string' || typeof state.exp !== 'number') return null
  return state.exp > Date.now() ? { nonce: state.nonce, next: state.next, exp: state.exp } : null
}

/** Pure: reads and checks ID-token claims. Signature checks are unnecessary for a token received directly from Google over TLS (OIDC Core 3.1.3.7). */
export function parseGoogleIdToken(idToken: string, clientId: string, now: number = Date.now()): SessionUser {
  const payload = idToken.split('.')[1]
  let claims: Partial<GoogleIdClaims> = {}
  try {
    claims = JSON.parse(Buffer.from(payload ?? '', 'base64url').toString('utf8')) as Partial<GoogleIdClaims>
  } catch (error) {
    console.error('[auth] unreadable ID token', error)
    throw new AppError('UNAUTHENTICATED', 'Google could not sign you in. Try again.')
  }
  const valid = GOOGLE_ISSUERS.includes(claims.iss ?? '') && claims.aud === clientId && (claims.exp ?? 0) * 1000 > now
  if (!valid || typeof claims.sub !== 'string' || typeof claims.email !== 'string' || claims.email_verified !== true) {
    throw new AppError('UNAUTHENTICATED', 'Google could not confirm this account. Try again.')
  }
  return { sub: claims.sub, email: claims.email.toLowerCase(), name: claims.name ?? claims.email, picture: claims.picture ?? null }
}

export interface CallbackInput {
  code: string | undefined
  state: string | undefined
  stateCookie: string | undefined
  error: string | undefined
}

export async function completeGoogleSignIn(input: CallbackInput): Promise<SignInResult> {
  const config = requireGoogleConfig()
  const state = readState(config.sessionSecret, input.stateCookie)
  if (input.error) throw new AppError('UNAUTHENTICATED', 'Sign-in was cancelled.')
  if (!state || !input.code || input.state !== state.nonce) {
    throw new AppError('UNAUTHENTICATED', 'That sign-in expired or came from another browser. Try again.')
  }
  const idToken = await googleOAuthRepository.exchangeCodeForIdToken({
    code: input.code, clientId: config.clientId, clientSecret: config.clientSecret, redirectUri: config.redirectUri,
  })
  const user = parseGoogleIdToken(idToken, config.clientId)
  const claims: SessionClaims = { ...user, exp: Date.now() + SESSION_TTL_MS }
  return { sessionCookie: encodeSignedToken(config.sessionSecret, claims), next: state.next }
}

/** The signed-in user for a session cookie, or null when absent, tampered with, expired or sign-in is off. */
export function readSession(cookie: string | undefined): SessionUser | null {
  const config = googleConfig()
  const value = config && cookie ? decodeSignedToken(config.sessionSecret, cookie) : null
  if (typeof value !== 'object' || value === null) return null
  const claims = value as Partial<SessionClaims>
  if (typeof claims.sub !== 'string' || typeof claims.email !== 'string' || typeof claims.exp !== 'number') return null
  if (claims.exp <= Date.now()) return null
  return { sub: claims.sub, email: claims.email, name: claims.name ?? claims.email, picture: claims.picture ?? null }
}
