// Sign-in goes through the shared Vyostra account (Cognito Hosted UI with Google), so Edits has no login of its own.
export const SESSION_COOKIE = 'vye_session'
export const OAUTH_STATE_COOKIE = 'vye_oauth'
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000
export const OAUTH_STATE_TTL_MS = 10 * 60 * 1000
export const CALLBACK_PATH = '/api/auth/callback'
export const DEFAULT_AFTER_SIGN_IN = '/account'
/** Requested from the Vyostra app client; 'profile' is not in its allowed scopes. */
export const OAUTH_SCOPES = 'openid email'
