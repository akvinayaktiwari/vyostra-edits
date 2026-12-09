import { Hono } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { AppError } from '../lib/errors.js'
import { OAUTH_STATE_COOKIE, OAUTH_STATE_TTL_MS, SESSION_COOKIE, SESSION_TTL_MS } from '../lib/session-config.js'
import { completeGoogleSignIn, startGoogleSignIn } from '../services/auth-service.js'

export const authRoutes = new Hono()

const COOKIE_BASE = { httpOnly: true, secure: true, sameSite: 'Lax' } as const

authRoutes.get('/google/start', (c) => {
  const start = startGoogleSignIn(c.req.query('next') ?? null)
  setCookie(c, OAUTH_STATE_COOKIE, start.stateCookie, { ...COOKIE_BASE, path: '/api/auth', maxAge: OAUTH_STATE_TTL_MS / 1000 })
  return c.redirect(start.url, 302)
})

authRoutes.get('/google/callback', async (c) => {
  const input = { code: c.req.query('code'), state: c.req.query('state'), error: c.req.query('error'), stateCookie: getCookie(c, OAUTH_STATE_COOKIE) }
  deleteCookie(c, OAUTH_STATE_COOKIE, { path: '/api/auth' })
  try {
    const result = await completeGoogleSignIn(input)
    setCookie(c, SESSION_COOKIE, result.sessionCookie, { ...COOKIE_BASE, path: '/', maxAge: SESSION_TTL_MS / 1000 })
    return c.redirect(result.next, 302)
  } catch (error) {
    if (!(error instanceof AppError)) throw error
    console.warn('[auth] sign-in failed', { code: error.code, message: error.message })
    return c.redirect(`/account?login_error=${encodeURIComponent(error.message)}`, 302)
  }
})

authRoutes.post('/logout', (c) => {
  deleteCookie(c, SESSION_COOKIE, { path: '/', secure: true })
  return c.json({ success: true, data: { signedOut: true } })
})
