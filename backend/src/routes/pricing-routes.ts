import { Hono } from 'hono'
import { VIEWER_COUNTRY_HEADER } from '../lib/request-context.js'
import { getPricingSnapshot } from '../services/pricing-service.js'

export const pricingRoutes = new Hono()

pricingRoutes.get('/', async (c) => {
  c.header('Cache-Control', 'no-store')
  return c.json({ success: true, data: await getPricingSnapshot(c.req.header(VIEWER_COUNTRY_HEADER) ?? null) })
})
