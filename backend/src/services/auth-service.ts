import { optionalEnv } from '../lib/env.js'
import { AppError } from '../lib/errors.js'
import { CALLBACK_PATH, DEFAULT_AFTER_SIGN_IN, OAUTH_SCOPES, OAUTH_STATE_TTL_MS, SESSION_TTL_MS } from '../lib/session-config.js'
import { decodeSignedToken, encodeSignedToken, randomNonce } from '../lib/signed-token.js'
import * as vyostraAuthRepository from '../repositories/vyostra-auth-repository.js'
import type { VyostraPool } from '../repositories/vyostra-auth-repository.js'
import type { OAuthState, SessionClaims, SessionUser, SignInResult, SignInStart } from '../types/index.js'

interface AuthConfig {
  pool: VyostraPool
  sessionSecret: string
  redirectUri: string
}

/** Sign-in uses the shared Vyostra account. It is available only when every value is configured. */
export function authConfig(): AuthConfig | null {
  const domain = optionalEnv('COGNITO_DOMAIN')
  const clientId = optionalEnv('COGNITO_CLIENT_ID')
  const userPoolId = optionalEnv('COGNITO_USER_POOL_ID')
  const sessionSecret = optionalEnv('SESSION_SECRET')
  const siteUrl = optionalEnv('FRONTEND_URL')
  if (!domain || !clientId || !userPoolId || !sessionSecret || !siteUrl) return null
  return { pool: { domain, clientId, userPoolId }, sessionSecret, redirectUri: `${siteUrl.replace(/\/$/, '')}${CALLBACK_PATH}` }
}

function requireAuthConfig(): AuthConfig {
  const config = authConfig()
  if (!config) throw new AppError('CONFIG_ERROR', 'Sign-in is not set up yet.')
  return config
}

/** Pure: only same-site paths are allowed after sign-in, so the callback can't redirect off-site. */
export function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return DEFAULT_AFTER_SIGN_IN
  return next
}

/** Sends the visitor to the Vyostra sign-in page (Google), the same one vyostra.com uses. */
export function startSignIn(next: string | null): SignInStart {
  const config = requireAuthConfig()
  const state: OAuthState = { nonce: randomNonce(), next: safeNextPath(next), exp: Date.now() + OAUTH_STATE_TTL_MS }
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: config.pool.clientId,
    redirect_uri: config.redirectUri,
    scope: OAUTH_SCOPES,
    identity_provider: 'Google',
    state: state.nonce,
  })
  return { url: `https://${config.pool.domain}/oauth2/authorize?${params.toString()}`, stateCookie: encodeSignedToken(config.sessionSecret, state) }
}

function readState(secret: string, cookie: string | undefined): OAuthState | null {
  const value = cookie ? decodeSignedToken(secret, cookie) : null
  if (typeof value !== 'object' || value === null) return null
  const state = value as Partial<OAuthState>
  if (typeof state.nonce !== 'string' || typeof state.next !== 'string' || typeof state.exp !== 'number') return null
  return state.exp > Date.now() ? { nonce: state.nonce, next: state.next, exp: state.exp } : null
}

export interface CallbackInput {
  code: string | undefined
  state: string | undefined
  stateCookie: string | undefined
  error: string | undefined
}

export async function completeSignIn(input: CallbackInput): Promise<SignInResult> {
  const config = requireAuthConfig()
  const state = readState(config.sessionSecret, input.stateCookie)
  if (input.error) throw new AppError('UNAUTHENTICATED', 'Sign-in was cancelled.')
  if (!state || !input.code || input.state !== state.nonce) {
    throw new AppError('UNAUTHENTICATED', 'That sign-in expired or came from another browser. Try again.')
  }
  const idToken = await vyostraAuthRepository.exchangeCode(config.pool, input.code, config.redirectUri)
  const identity = await vyostraAuthRepository.verifyIdToken(config.pool, idToken)
  const user: SessionUser = { sub: identity.sub, email: identity.email, name: identity.name ?? identity.email, picture: null }
  const claims: SessionClaims = { ...user, exp: Date.now() + SESSION_TTL_MS }
  return { sessionCookie: encodeSignedToken(config.sessionSecret, claims), next: state.next }
}

/** The signed-in user for a session cookie, or null when absent, tampered with, expired or sign-in is off. */
export function readSession(cookie: string | undefined): SessionUser | null {
  const config = authConfig()
  const value = config && cookie ? decodeSignedToken(config.sessionSecret, cookie) : null
  if (typeof value !== 'object' || value === null) return null
  const claims = value as Partial<SessionClaims>
  if (typeof claims.sub !== 'string' || typeof claims.email !== 'string' || typeof claims.exp !== 'number') return null
  if (claims.exp <= Date.now()) return null
  return { sub: claims.sub, email: claims.email, name: claims.name ?? claims.email, picture: claims.picture ?? null }
}
