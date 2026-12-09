import { Hono } from 'hono'
import { getCookie } from 'hono/cookie'
import { SESSION_COOKIE } from '../lib/session-config.js'
import { VIEWER_COUNTRY_HEADER } from '../lib/request-context.js'
import { createCheckout, verifyPayment } from '../services/checkout-service.js'

export const checkoutRoutes = new Hono()

checkoutRoutes.post('/', async (c) => {
  const body: unknown = await c.req.json().catch(() => null)
  const context = { countryHeader: c.req.header(VIEWER_COUNTRY_HEADER) ?? null, sessionCookie: getCookie(c, SESSION_COOKIE) }
  return c.json({ success: true, data: await createCheckout(body, context) })
})

checkoutRoutes.post('/verify', async (c) => {
  const body: unknown = await c.req.json().catch(() => null)
  return c.json({ success: true, data: await verifyPayment(body) })
})
