<div align="center">

<img src="frontend/public/logo-mark.png" alt="Vyostra Edits logo" width="72">

# Vyostra Edits

**Claude can't edit video. So we gave it superpowers.**

The landing site and checkout for Vyostra Edits, the AI video editor (MCP) for Claude and ChatGPT.<br />
Give it a raw short clip and get back a finished Reel, Short or TikTok with motion graphics, sound effects and premium typography.

[**Live site →**](https://d213be5ivniead.cloudfront.net)

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Hono](https://img.shields.io/badge/Hono-API-E36002?style=flat-square&logo=hono&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-S3%20%2B%20CloudFront%20%2B%20Lambda-FF9900?style=flat-square&logo=amazonwebservices&logoColor=white)
![Razorpay](https://img.shields.io/badge/Payments-Razorpay-0C2451?style=flat-square&logo=razorpay&logoColor=white)

<img src="docs/screenshots/desktop-hero.png" alt="Vyostra Edits landing page hero" width="900">

</div>

## What's inside

| | |
|---|---|
| <img src="docs/screenshots/desktop-before-after.png" alt="Before and after section" width="420"> | <img src="docs/screenshots/desktop-pricing.png" alt="Pricing section" width="420"> |
| **Before and after.** Each of the 9 skills shown on a real raw clip next to the finished edit. | **Pricing.** Monthly, yearly and a lifetime launch ladder priced on the server. |

- **9 reel skills:** Marquee, Slice, Vortex, Newsprint, Noir, Whiteboard, Velvet, Neon and Polaroid, each with its own video.
- **An animated editor demo:** a prompt goes in and the timeline fills in step by step.
- **Clone a creator:** paste a creator and their style is applied to your own footage.
- **Docs, FAQ and legal pages:** setup for Claude Code, Claude Desktop and Codex (ChatGPT).
- **Checkout:** Razorpay orders and subscriptions, with HMAC-verified payments and webhooks.
- **Sign in with Google (optional):** an Account page lists the licences bought with your Google email.
- **Works on phones:** checked at 360, 375, 390 and 414 px wide.

<p align="center"><img src="docs/screenshots/mobile-hero.png" alt="Mobile layout" width="280"></p>

## Project layout

```
frontend/  React + Vite + Tailwind v4: landing page, docs and legal pages
  src/components/sections/   one file per landing-page section
  src/content/               all copy, skills, FAQ and legal text
  public/videos/             skill clips, before/after pairs, closing reel
backend/   Hono + TypeScript API, run as an AWS Lambda (Function URL) or local Node
  src/routes/        HTTP handlers only
  src/services/      checkout, pricing and webhook logic
  src/repositories/  DynamoDB and Razorpay calls
docs/screenshots/  images used in this README
```

## Run it locally

```bash
# Backend: http://localhost:8787
cd backend && cp .env.example .env   # fill in your Razorpay keys
npm install && npm run dev
npm test

# Frontend: http://localhost:5173
cd frontend && cp .env.example .env.local
npm install && npm run dev
```

## Pricing (set on the server)

| Plan | Price (USD) | Razorpay object |
|---|---|---|
| Monthly | $29/mo | Subscription (`RAZORPAY_PLAN_MONTHLY`) |
| Yearly | $99/yr | Subscription (`RAZORPAY_PLAN_YEARLY`) |
| Lifetime | launch ladder → $99 | One-time order |

Lifetime launch ladder: first 540 at $29, the next 50 at $39, the next 50 at $49, the next 100 at $79, then $99.
The current tier comes from a sold count in DynamoDB (`backend/src/services/pricing-service.ts`).
Buyers in India (from CloudFront's viewer-country header) pay for lifetime in rupees, so UPI and RuPay work.
Prices are still shown in USD, and subscriptions are always charged in USD.
Prices are always set on the server and never taken from the browser. To change them, edit
`backend/src/lib/pricing-config.ts` and the display fallback in `frontend/src/lib/pricing.ts`.

## Launch offer

Set `LAUNCH_ENDS_AT` (ISO 8601) on the API to turn on an "Offer ends in" countdown in the top bar and a
launch-offer popup. The popup opens 3 seconds after load or when the pointer leaves through the top of the
window, at most once per browser session, and never after a purchase on that device.
With no deadline set, neither appears.

## Sign in with Google

Signing in is optional: guests can still buy with just an email.
1. `GET /api/auth/google/start?next=/path` sets a signed, 10-minute state cookie and redirects to Google.
2. `GET /api/auth/google/callback` checks the state, exchanges the code directly with Google, checks the
   ID token (issuer, audience, expiry, verified email) and sets an HttpOnly, Secure, SameSite=Lax session cookie
   for 30 days. It then returns to `next`, which may only be a path on the same site.
3. `GET /api/me` → `{ signInAvailable, user, lifetime, purchases }`. `POST /api/auth/logout` clears the cookie.

Sessions are signed cookies (HMAC with `SESSION_SECRET`), so there's no session table. When a purchase is paid,
an `OWNER#<email>` row is written, and the Account page reads it with one Query.
Signed-in buyers always get their licence on their Google email.

## Payment flow

1. `POST /api/checkout { plan, currency, email }` creates a Razorpay order (lifetime) or subscription (monthly or yearly), plus a `created` purchase with a licence key.
2. The browser opens Razorpay Checkout.
3. `POST /api/checkout/verify` checks the HMAC signature with a timing-safe comparison, marks the purchase `paid` exactly once and returns the licence key.
4. `POST /api/webhooks/razorpay` (`order.paid`, `subscription.charged`, `subscription.cancelled`) is the backup if the browser closes. Events for other products on the same Razorpay account are ignored.

## Deployment (AWS)

```
Browser → CloudFront ─┬─ /*      → S3 (private, Origin Access Control)
                      └─ /api/*  → Lambda Function URL → DynamoDB
```

- **Frontend:** build with `VITE_API_URL=""` so API calls go to the same domain, then sync `frontend/dist` to S3.
  Hashed assets are cached for a year and `index.html` is served with `no-cache`.
  A CloudFront viewer-request function rewrites paths without a file extension to `/index.html` for client-side routing.
- **Backend:** `npm run build` bundles `backend/index.ts` into `backend/dist/index.js` for a Node 20 Lambda.
  It needs one DynamoDB table (`DYNAMODB_TABLE_PURCHASES`, partition key `pk`, sort key `sk`).

### Razorpay dashboard
- Create 2 USD subscription plans, Monthly $29 and Yearly $99, and put their ids in `RAZORPAY_PLAN_MONTHLY` and `RAZORPAY_PLAN_YEARLY`.
- Add a webhook to `https://<site>/api/webhooks/razorpay` with the events `order.paid`, `subscription.charged`, `subscription.cancelled` and `subscription.completed`. Put its secret in `RAZORPAY_WEBHOOK_SECRET`.
- USD charges need International Payments turned on for the account.

## Launch checklist

- [x] Frontend live on S3 + CloudFront
- [x] Skill, before/after and reel videos
- [x] Backend on Lambda, with `/api/*` routed through CloudFront
- [ ] Add the Razorpay keys and plan ids to the Lambda (checkout answers "not open yet" until then)
- [ ] Set `LAUNCH_ENDS_AT` to turn on the countdown and the launch-offer popup
- [x] Google sign-in, session cookie, `/api/me` and Account page
- [ ] Create the Google OAuth client and add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to the Lambda
- [ ] Custom domain with an ACM certificate
- [ ] Point `INSTALL_COMMANDS` in `frontend/src/content/site-content.ts` at the real installer URLs
- [ ] Email the licence key after payment (e.g. SES); for now it's shown on screen and stored
- [ ] Re-check the comparison table against each competitor's current pricing
- [ ] Have the legal copy in `frontend/src/content/legal-content.ts` reviewed

---

<sub>© 2026 Vyostra. All rights reserved. Vyostra Edits is not made by, or affiliated with, Anthropic or OpenAI.</sub>
