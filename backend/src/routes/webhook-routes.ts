import { Hono } from 'hono'
import { handleRazorpayWebhook } from '../services/webhook-service.js'

export const webhookRoutes = new Hono()

// Raw text body: the HMAC is computed over the exact bytes Razorpay sent.
webhookRoutes.post('/razorpay', async (c) => {
  await handleRazorpayWebhook(await c.req.text(), c.req.header('x-razorpay-signature'))
  return c.json({ success: true })
})
