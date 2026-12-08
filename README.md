# Vyostra Edits

Marketing site + Razorpay checkout for **Vyostra Edits**, the AI video editor (MCP) for Claude and ChatGPT.

```
backend/   Hono + TypeScript API (Lambda Function URL or local Node). Razorpay orders, subscriptions, webhooks.
frontend/  React + Vite + Tailwind v4 landing page, docs and legal pages.
```

## Pricing (server-authoritative)

| Plan | Price (USD only) | Razorpay object |
|---|---|---|
| Monthly | $29/mo | Subscription (`RAZORPAY_PLAN_MONTHLY`) |
| Yearly | $99/yr | Subscription (`RAZORPAY_PLAN_YEARLY`) |
| Lifetime | launch ladder → $99 | One-time Order |

Lifetime launch ladder: first 540 @ $29 → next 50 @ $39 → next 50 @ $49 → next 100 @ $79 → $99.
The live tier is computed from a sold-count in DynamoDB (`backend/src/services/pricing-service.ts`); amounts are
always priced on the server, never sent by the browser. Edit prices in `backend/src/lib/pricing-config.ts`
(and the display fallback in `frontend/src/lib/pricing.ts`).

## Payment flow

1. `POST /api/checkout { plan, currency, email }` → creates a Razorpay order (lifetime) or subscription (monthly/yearly) and a `created` purchase with a licence key.
2. Browser opens Razorpay Checkout.
3. `POST /api/checkout/verify` → HMAC signature check (timing-safe) → purchase marked `paid` exactly once → licence key returned.
4. `POST /api/webhooks/razorpay` (`order.paid`, `subscription.charged`, `subscription.cancelled`) is the backup path if the browser closes. Events for other products on the same Razorpay account are ignored.

## Setup

```bash
# Backend
cd backend && cp .env.example .env   # fill in the same Razorpay keys as Vyostra
npm install && npm run dev            # http://localhost:8787
npm test

# Frontend
cd frontend && cp .env.example .env.local
npm install && npm run dev            # http://localhost:5173
```

### Razorpay dashboard (same account as Vyostra)
- Create 2 USD subscription plans: Monthly $29 and Yearly $99 → put ids in `RAZORPAY_PLAN_MONTHLY` / `RAZORPAY_PLAN_YEARLY`.
- Add a webhook → `https://<api>/api/webhooks/razorpay`, events `order.paid`, `subscription.charged`, `subscription.cancelled`, `subscription.completed` → secret in `RAZORPAY_WEBHOOK_SECRET`.
- USD charges need International Payments enabled on the account.

### DynamoDB
One table (`DYNAMODB_TABLE_PURCHASES`), partition key `pk` (S), sort key `sk` (S).

## Before launch
- Add your own videos to `frontend/public/videos/` (file names in its README). Until then, styled placeholders show.
- Point `INSTALL_COMMANDS` in `frontend/src/content/site-content.ts` at real installer URLs.
- Verify the competitor comparison table against each product's current pricing page.
- Have a lawyer review `frontend/src/content/legal-content.ts`.
- Email the licence key after payment (e.g. SES); it's currently shown on screen and stored.
