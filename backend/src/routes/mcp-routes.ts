import { Hono } from 'hono'
import type { Context } from 'hono'
import { getCookie } from 'hono/cookie'
import { SESSION_COOKIE } from '../lib/session-config.js'
import { tokenFrom } from '../lib/request-context.js'
import type { Credentials } from '../services/access-service.js'
import { latestMcp, mcpBundleLink, mcpContentLink, mcpServerLink } from '../services/mcp-service.js'

export const mcpRoutes = new Hono()

mcpRoutes.use('*', async (c, next) => {
  await next()
  c.header('Cache-Control', 'no-store')
})

function credentialsOf(c: Context): Credentials {
  return { token: tokenFrom(c.req.header('authorization'), c.req.query('t')), sessionCookie: getCookie(c, SESSION_COOKIE) }
}

mcpRoutes.get('/latest', async (c) => c.json({ success: true, data: await latestMcp() }))
mcpRoutes.get('/server', async (c) => c.redirect(await mcpServerLink(credentialsOf(c)), 302))
mcpRoutes.get('/content', async (c) => c.redirect(await mcpContentLink(credentialsOf(c)), 302))
mcpRoutes.get('/bundle/:name', async (c) => c.redirect(await mcpBundleLink(c.req.param('name'), credentialsOf(c)), 302))
