import { Hono } from 'hono'
import { getCookie } from 'hono/cookie'
import { SESSION_COOKIE } from '../lib/session-config.js'
import { VIEWER_COUNTRY_HEADER } from '../lib/request-context.js'
import { getMe } from '../services/account-service.js'

export const meRoutes = new Hono()

meRoutes.get('/', async (c) => {
  c.header('Cache-Control', 'no-store')
  return c.json({ success: true, data: await getMe(getCookie(c, SESSION_COOKIE), c.req.header(VIEWER_COUNTRY_HEADER) ?? null) })
})
