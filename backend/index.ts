// AWS Lambda entry point. HTTP requests (Function URL via CloudFront) go to the Hono app;
// the EventBridge schedule runs the payment reconcile job instead.
import { handle } from 'hono/aws-lambda'
import { app } from './src/app.js'
import { reconcilePayments } from './src/services/reconcile-service.js'
import type { ReconcileSummary } from './src/types/index.js'

const httpHandler = handle(app)

type HttpEvent = Parameters<typeof httpHandler>[0]
type HttpResult = Awaited<ReturnType<typeof httpHandler>>

/** EventBridge scheduled events carry `source: "aws.events"` and a `detail-type`. */
function isScheduledEvent(event: unknown): boolean {
  return typeof event === 'object' && event !== null && 'source' in event && event.source === 'aws.events'
}

export async function handler(event: unknown, context: Parameters<typeof httpHandler>[1]): Promise<HttpResult | ReconcileSummary> {
  if (isScheduledEvent(event)) return reconcilePayments()
  return httpHandler(event as HttpEvent, context)
}
