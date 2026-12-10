import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { AppError } from './lib/errors.js'
import { requireEnv } from './lib/env.js'
import { authRoutes } from './routes/auth-routes.js'
import { checkoutRoutes } from './routes/checkout-routes.js'
import { meRoutes } from './routes/me-routes.js'
import { pricingRoutes } from './routes/pricing-routes.js'
import { webhookRoutes } from './routes/webhook-routes.js'
import { accountRoutes } from './routes/account-routes.js'
import { downloadRoutes } from './routes/download-routes.js'
import { licenseRoutes } from './routes/license-routes.js'
import { mcpRoutes } from './routes/mcp-routes.js'

export const app = new Hono()

app.use('/api/pricing/*', cors({ origin: () => requireEnv('FRONTEND_URL') }))
app.use('/api/checkout/*', cors({ origin: () => requireEnv('FRONTEND_URL') }))

app.get('/api/health', (c) => c.json({ ok: true }))
app.route('/api/pricing', pricingRoutes)
app.route('/api/checkout', checkoutRoutes)
app.route('/api/webhooks', webhookRoutes)
app.route('/api/auth', authRoutes)
app.route('/api/me', meRoutes)
app.route('/api/account', accountRoutes)
app.route('/api/download', downloadRoutes)
app.route('/api/license', licenseRoutes)
app.route('/api/mcp', mcpRoutes)

app.onError((error, c) => {
  if (error instanceof AppError) {
    return c.json({ success: false, code: error.code, error: error.message }, error.status)
  }
  console.error('[api] unhandled error', error)
  return c.json({ success: false, code: 'INTERNAL', error: 'Something went wrong. Nothing was charged.' }, 500)
})
