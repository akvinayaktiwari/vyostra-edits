import { Hono } from 'hono'
import { createCheckout, verifyPayment } from '../services/checkout-service.js'

export const checkoutRoutes = new Hono()

checkoutRoutes.post('/', async (c) => {
  const body: unknown = await c.req.json().catch(() => null)
  return c.json({ success: true, data: await createCheckout(body) })
})

checkoutRoutes.post('/verify', async (c) => {
  const body: unknown = await c.req.json().catch(() => null)
  return c.json({ success: true, data: await verifyPayment(body) })
})
