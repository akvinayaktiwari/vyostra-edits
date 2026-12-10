import { APPROVE_PATH, DEVICE_POLL_INTERVAL_S, DEVICE_TTL_MS, USER_CODE_ALPHABET } from '../lib/device-config.js'
import { randomSecret, randomUserCode, sameDigest, sha256Hex } from '../lib/crypto-utils.js'
import { requireEnv } from '../lib/env.js'
import { AppError } from '../lib/errors.js'
import * as deviceRepository from '../repositories/device-repository.js'
import { issueAccessToken } from './access-service.js'
import { readSession } from './auth-service.js'
import { getEntitlement } from './entitlement-service.js'
import type { DevicePoll, DeviceRequest, DeviceStart, DeviceView } from '../types/index.js'

// The installer (or the MCP app) starts a request and polls; the owner approves it in the browser.
// The poll value is `<userCode>.<secret>`: the user code alone (shown in the approve link) can't collect the token.

export function normaliseUserCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^(.{4})(.{4})$/, '$1-$2')
}

export async function startDevice(now: number = Date.now()): Promise<DeviceStart> {
  const userCode = randomUserCode(USER_CODE_ALPHABET)
  const secret = randomSecret()
  const request: DeviceRequest = {
    userCode, secretHash: sha256Hex(secret), status: 'pending', createdAt: new Date(now).toISOString(),
    expiresAt: now + DEVICE_TTL_MS, email: null, pendingToken: null,
  }
  await deviceRepository.saveDevice(request)
  const approveUrl = `${requireEnv('FRONTEND_URL').replace(/\/$/, '')}${APPROVE_PATH}?code=${encodeURIComponent(userCode)}`
  return { code: `${userCode}.${secret}`, userCode, approveUrl, expiresIn: DEVICE_TTL_MS / 1000, interval: DEVICE_POLL_INTERVAL_S }
}

async function liveRequest(userCode: string, now: number): Promise<DeviceRequest> {
  const request = await deviceRepository.getDevice(userCode)
  if (!request || request.expiresAt <= now) throw new AppError('GONE', 'This approval expired. Run the installer again.')
  return request
}

/** The installer's poll: pending, the token once approved, 403 when the owner said no, 410 when expired. */
export async function pollDevice(code: string, now: number = Date.now()): Promise<DevicePoll> {
  const [rawUserCode, secret] = code.split('.')
  if (!rawUserCode || !secret) throw new AppError('BAD_REQUEST', 'Missing or malformed code.')
  const request = await liveRequest(normaliseUserCode(rawUserCode), now)
  if (!sameDigest(request.secretHash, sha256Hex(secret))) throw new AppError('GONE', 'This approval expired. Run the installer again.')
  if (request.status === 'denied') throw new AppError('FORBIDDEN', 'The install was not approved.')
  if (request.status === 'pending' || !request.pendingToken) return { status: 'pending' }
  await deviceRepository.deleteDevice(request.userCode)
  return { status: 'approved', token: request.pendingToken }
}

function requireUser(sessionCookie: string | undefined): { email: string } {
  const user = readSession(sessionCookie)
  if (!user) throw new AppError('UNAUTHENTICATED', 'Sign in first')
  return user
}

/** What the approve page shows: the code, its state, and whether this account owns Vyostra Edits. */
export async function viewDevice(rawUserCode: string, sessionCookie: string | undefined, now: number = Date.now()): Promise<DeviceView> {
  const user = requireUser(sessionCookie)
  const userCode = normaliseUserCode(rawUserCode)
  const request = await deviceRepository.getDevice(userCode)
  const expired = !request || request.expiresAt <= now
  const { active } = await getEntitlement(user.email, now)
  return { userCode, status: expired ? 'expired' : request.status, owner: active, email: user.email }
}

/** Approve (owners only) or deny. Each request can be decided once. */
export async function decideDevice(rawUserCode: string, approve: boolean, sessionCookie: string | undefined, now: number = Date.now()): Promise<DeviceView> {
  const user = requireUser(sessionCookie)
  const request = await liveRequest(normaliseUserCode(rawUserCode), now)
  const { active } = await getEntitlement(user.email, now)
  if (approve && !active) throw new AppError('FORBIDDEN', 'This account has no Vyostra Edits licence yet.')
  const token = approve ? await issueAccessToken(user.email, 'device') : null
  const decided = await deviceRepository.decideDevice(request.userCode, approve ? 'approved' : 'denied', user.email, token)
  if (!decided) throw new AppError('GONE', 'This install was already approved or declined.')
  return { userCode: request.userCode, status: approve ? 'approved' : 'denied', owner: active, email: user.email }
}
