import { Hono } from 'hono'
import { getCookie } from 'hono/cookie'
import { SESSION_COOKIE } from '../lib/session-config.js'
import { buyRedirect, parseBuyPlan } from '../services/account-service.js'

export const accountRoutes = new Hono()

/** Deep link for "Buy" buttons and emails: /api/account/buy?plan=monthly|yearly (default Lifetime). */
accountRoutes.get('/buy', async (c) => {
  const target = await buyRedirect(parseBuyPlan(c.req.query('plan')), getCookie(c, SESSION_COOKIE))
  return c.redirect(target, 302)
})
