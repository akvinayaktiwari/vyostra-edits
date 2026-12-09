// Cookie names and lifetimes for Google sign-in. Paths and flags are fixed: the site and API share one origin.
export const SESSION_COOKIE = 'vye_session'
export const OAUTH_STATE_COOKIE = 'vye_oauth'
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000
export const OAUTH_STATE_TTL_MS = 10 * 60 * 1000
export const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
export const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
export const GOOGLE_ISSUERS: readonly string[] = ['https://accounts.google.com', 'accounts.google.com']
export const CALLBACK_PATH = '/api/auth/google/callback'
export const DEFAULT_AFTER_SIGN_IN = '/account'
