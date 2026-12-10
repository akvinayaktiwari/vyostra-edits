import { Hono } from 'hono'
import { getCookie } from 'hono/cookie'
import { SESSION_COOKIE } from '../lib/session-config.js'
import { tokenFrom } from '../lib/request-context.js'
import { getLicense } from '../services/access-service.js'

export const licenseRoutes = new Hono()

/** The MCP app's check: `Authorization: Bearer <token>` -> { email, lifetime, plan, active }. */
licenseRoutes.get('/', async (c) => {
  c.header('Cache-Control', 'no-store')
  const credentials = { token: tokenFrom(c.req.header('authorization'), undefined), sessionCookie: getCookie(c, SESSION_COOKIE) }
  return c.json({ success: true, data: await getLicense(credentials) })
})
