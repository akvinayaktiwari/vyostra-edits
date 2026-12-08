import { Hono } from 'hono'
import { getPricingSnapshot } from '../services/pricing-service.js'

export const pricingRoutes = new Hono()

pricingRoutes.get('/', async (c) => c.json({ success: true, data: await getPricingSnapshot() }))
