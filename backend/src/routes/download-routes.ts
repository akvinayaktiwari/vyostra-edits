import { Hono } from 'hono'
import { getCookie } from 'hono/cookie'
import { AppError } from '../lib/errors.js'
import { SESSION_COOKIE } from '../lib/session-config.js'
import { tokenFrom } from '../lib/request-context.js'
import { createPersonalToken } from '../services/access-service.js'
import { decideDevice, pollDevice, startDevice, viewDevice } from '../services/device-service.js'
import { downloadLink, latestRelease, parseEdition } from '../services/release-service.js'

export const downloadRoutes = new Hono()

downloadRoutes.use('*', async (c, next) => {
  await next()
  c.header('Cache-Control', 'no-store')
})

// Installer / MCP app side.
downloadRoutes.post('/device/start', async (c) => c.json({ success: true, data: await startDevice() }))

downloadRoutes.get('/device/poll', async (c) => {
  const result = await pollDevice(c.req.query('code') ?? '')
  return c.json({ success: true, data: result }, result.status === 'pending' ? 202 : 200)
})

// Browser side (the approve page), signed in with the Vyostra account.
downloadRoutes.get('/device/:userCode', async (c) =>
  c.json({ success: true, data: await viewDevice(c.req.param('userCode'), getCookie(c, SESSION_COOKIE)) }))

downloadRoutes.post('/device/:userCode/:decision', async (c) => {
  const decision = c.req.param('decision')
  if (decision !== 'approve' && decision !== 'deny') throw new AppError('NOT_FOUND', 'Unknown action.')
  const view = await decideDevice(c.req.param('userCode'), decision === 'approve', getCookie(c, SESSION_COOKIE))
  return c.json({ success: true, data: view })
})

downloadRoutes.post('/token', async (c) =>
  c.json({ success: true, data: { token: await createPersonalToken(getCookie(c, SESSION_COOKIE)) } }))

// Releases.
downloadRoutes.get('/latest', async (c) => {
  const release = await latestRelease(parseEdition(c.req.query('edition')))
  if (!release) throw new AppError('NOT_FOUND', 'The first release is on its way.')
  return c.json({ success: true, data: release })
})

downloadRoutes.get('/file/:name', async (c) => {
  const credentials = { token: tokenFrom(c.req.header('authorization'), c.req.query('t')), sessionCookie: getCookie(c, SESSION_COOKIE) }
  return c.redirect(await downloadLink(c.req.param('name'), credentials), 302)
})
