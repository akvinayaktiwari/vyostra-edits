import { GOOGLE_TOKEN_URL } from '../lib/session-config.js'
import { AppError } from '../lib/errors.js'

export interface GoogleTokenInput {
  code: string
  clientId: string
  clientSecret: string
  redirectUri: string
}

/** Exchanges an authorization code for Google's ID token (returned straight from Google over TLS). */
export async function exchangeCodeForIdToken(input: GoogleTokenInput): Promise<string> {
  const body = new URLSearchParams({
    code: input.code,
    client_id: input.clientId,
    client_secret: input.clientSecret,
    redirect_uri: input.redirectUri,
    grant_type: 'authorization_code',
  })
  let res: Response
  try {
    res = await fetch(GOOGLE_TOKEN_URL, { method: 'POST', body, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
  } catch (error) {
    console.error('[google] token endpoint unreachable', error)
    throw new AppError('PROVIDER_ERROR', 'Google sign-in is unreachable right now. Try again.')
  }
  const json: unknown = await res.json().catch(() => null)
  const idToken = typeof json === 'object' && json !== null && 'id_token' in json ? json.id_token : null
  if (!res.ok || typeof idToken !== 'string') {
    console.error('[google] token exchange failed', { status: res.status, body: json })
    throw new AppError('PROVIDER_ERROR', 'Google could not sign you in. Try again.')
  }
  return idToken
}
