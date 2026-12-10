import { ACCESS_TOKEN_PREFIX } from '../lib/device-config.js'
import { randomSecret, sha256Hex } from '../lib/crypto-utils.js'
import { AppError } from '../lib/errors.js'
import * as deviceRepository from '../repositories/device-repository.js'
import { readSession } from './auth-service.js'
import { getEntitlement } from './entitlement-service.js'
import type { AccessTokenRecord, Entitlement } from '../types/index.js'

/** How a request proves who it is: a token (installer, MCP app) or the site's session cookie. */
export interface Credentials {
  token: string | null
  sessionCookie: string | undefined
}

/** Creates a token for this account. Only its hash is stored; the raw value is returned once. */
export async function issueAccessToken(email: string, source: AccessTokenRecord['source']): Promise<string> {
  const token = `${ACCESS_TOKEN_PREFIX}${randomSecret()}`
  await deviceRepository.saveAccessToken({ tokenHash: sha256Hex(token), email, source, createdAt: new Date().toISOString() })
  return token
}

async function emailFromToken(token: string): Promise<string | null> {
  if (!token.startsWith(ACCESS_TOKEN_PREFIX)) return null
  const record = await deviceRepository.getAccessToken(sha256Hex(token))
  return record?.email ?? null
}

/** The signed-in account behind these credentials, or null. A token wins over the cookie. */
export async function identify(credentials: Credentials): Promise<string | null> {
  if (credentials.token) return emailFromToken(credentials.token)
  return readSession(credentials.sessionCookie)?.email ?? null
}

/** Orion's /license: 401 when nobody is signed in, otherwise what the account may use. */
export async function getLicense(credentials: Credentials): Promise<Entitlement> {
  const email = await identify(credentials)
  if (!email) throw new AppError('UNAUTHENTICATED', 'Sign in first')
  return getEntitlement(email)
}

/** A personal install token for the Download page, for owners only. */
export async function createPersonalToken(sessionCookie: string | undefined): Promise<string> {
  const user = readSession(sessionCookie)
  if (!user) throw new AppError('UNAUTHENTICATED', 'Sign in first')
  const entitlement = await getEntitlement(user.email)
  if (!entitlement.active) throw new AppError('FORBIDDEN', 'This account has no Vyostra Edits licence yet.')
  return issueAccessToken(user.email, 'personal')
}
