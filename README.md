<div align="center">

<img src="frontend/public/logo-mark.png" alt="Vyostra Edits logo" width="72">

# Vyostra Edits

**Claude can't edit video. So we gave it superpowers.**

The landing site and checkout for Vyostra Edits, the AI video editor (MCP) for Claude and ChatGPT.<br />
Give it a raw short clip and get back a finished Reel, Short or TikTok with motion graphics, sound effects and premium typography.

[**Live site →**](https://edits.vyostra.com)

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
- **One Vyostra account (optional):** sign in with the same Google login as vyostra.com; an Account page lists your licences.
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

## Sign in (shared Vyostra account)

Edits has no accounts of its own. Signing in is optional (guests buy with just an email). It uses the **Vyostra account**:
the same Cognito user pool and Google button as vyostra.com.
1. `GET /api/auth/start?next=/path` sets a signed, 10-minute state cookie and redirects to the Vyostra Hosted UI (Google).
2. `GET /api/auth/callback` checks the state, exchanges the code with Cognito, verifies the ID token against the pool's
   published keys (`aws-jwt-verify`), and sets an HttpOnly, Secure, SameSite=Lax session cookie for 30 days.
   It then returns to `next`, which may only be a path on the same site.
3. `GET /api/me` → `{ signInAvailable, user, lifetime, plan, purchases, country }`. `plan` is a running subscription
   (`{ plan, status: active|cancelled, periodEnd }`). `POST /api/auth/logout` clears the cookie.
4. `GET /api/account/buy?plan=monthly|yearly` (Lifetime when omitted) is the deep link for Buy buttons and emails.
   Signed out, it goes to sign-in and comes back. If the account already owns Lifetime, it goes to `/account`.
   Otherwise it goes to `/?pay=<plan>`, which opens checkout.

When a purchase is paid, an `OWNER#<email>` row is written, and the Account page reads it with one Query.

## Payment flow

1. `POST /api/checkout { plan, currency, email }` creates a Razorpay order (lifetime) or subscription (monthly or yearly), plus a `created` purchase with a licence key.
2. The browser opens Razorpay Checkout.
3. `POST /api/checkout/verify` checks the HMAC signature with a timing-safe comparison, marks the purchase `paid` exactly once and returns the licence key.
4. **No webhook needed.** An EventBridge schedule runs every 10 minutes and asks Razorpay directly about unconfirmed
   checkouts and running subscriptions. That covers closed browsers, renewals and cancellations. It uses the same
   Razorpay account as Vyostra, with nothing to configure per product. (`POST /api/webhooks/razorpay` still exists if
   you ever want push updates; it's optional.)

## Licences, installs and downloads

This works like OrionEdits: the installer or the MCP app gets a token through a browser approval, and that token
unlocks downloads and the licence check. Owner means Lifetime, or a subscription inside the period already paid for.

| Endpoint | Who calls it | What it does |
|---|---|---|
| `POST /api/download/device/start` | installer / MCP app | → `{ code, userCode, approveUrl, expiresIn: 600, interval: 3 }`. Open `approveUrl` in the browser |
| `GET /api/download/device/poll?code=` | installer / MCP app | `202` pending, `200 { token }` once (then the request is gone), `403` declined, `410` expired |
| `GET /api/download/device/:userCode` | `/approve` page | the code, its state and whether the signed-in account is an owner |
| `POST /api/download/device/:userCode/approve` / `deny` | `/approve` page | owners only; each request is decided once |
| `POST /api/download/token` | `/download` page | a personal token, shown once, that skips the approval step |
| `GET /api/license` (`Authorization: Bearer <token>`) | MCP app | `{ email, lifetime, plan, active }`, or `401` |
| `GET /api/download/latest?edition=mcp\|desktop` | anyone | the release manifest, or `404` before the first release |
| `GET /api/download/file/:name?t=<token>` | installer / browser | owners get a `302` to a 5-minute signed S3 link; others get `401`/`403` |

- The poll value is `<userCode>.<secret>`. The short code in the approve link can't collect the token by itself.
- Tokens start with `vye_` and are stored only as SHA-256 hashes. Approval requests expire through DynamoDB TTL.
- **Publishing a release:** upload the files to the private `RELEASES_BUCKET`, then put `latest-mcp.json` (or `latest.json`
  for the desktop app) at the bucket root:
  `{ "version": "0.1.0", "tag": "v0.1.0", "edition": "mcp", "published": "<ISO date>", "files": [{ "name": "…-mac-arm64.zip", "size": 123, "key": "updates/mcp/…-mac-arm64.zip" }] }`.
  The Download page and `/api/download/latest` pick it up immediately.

## Deployment (AWS)

```
Browser → CloudFront ─┬─ /*      → S3 (private, Origin Access Control)
                      └─ /api/*  → Lambda Function URL → DynamoDB
EventBridge (every 10 min) ──────────→ same Lambda → asks Razorpay about pending payments
Lambda ─→ S3 releases bucket (private; signed 5-minute download links)
```

- **Frontend:** `cd frontend && VITE_API_URL="" npm run build && bash scripts/deploy-site.sh`.
  The build prerenders every public page (listed once, in `src/content/page-registry.ts`) to static HTML,
  and writes `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `404.html` and `app-shell.html`.
  It also generates the CloudFront function `dist-edge/site-router.js` from
  `deploy/cloudfront/site-router.template.js`: it serves pages at their slash URL (`/docs` answers 301 → `/docs/`),
  gives `/account`, `/approve` and `/download` the app shell, and gives unknown paths a real 404.
  The deploy script reads the bucket and distribution from `frontend/.env.deploy` (gitignored).
  Analytics: see [docs/analytics.md](docs/analytics.md).
- **Backend:** `npm run build` bundles `backend/index.ts` into `backend/dist/index.js` for a Node 20 Lambda.
  It needs one DynamoDB table (`DYNAMODB_TABLE_PURCHASES`, partition key `pk`, sort key `sk`).

### Razorpay dashboard
- Use the Vyostra Razorpay account's API keys. **No webhook** has to be added for this site.
- Create 2 USD subscription plans, Monthly $29 and Yearly $99, and put their ids in `RAZORPAY_PLAN_MONTHLY` and `RAZORPAY_PLAN_YEARLY`.
- USD charges need International Payments turned on for the account.

## Launch checklist

- [x] Frontend live on S3 + CloudFront
- [x] Skill, before/after and reel videos
- [x] Backend on Lambda, with `/api/*` routed through CloudFront
- [ ] Add Vyostra's Razorpay keys and the plan ids to the Lambda (checkout answers "not open yet" until then)
- [ ] Set `LAUNCH_ENDS_AT` to turn on the countdown and the launch-offer popup
- [x] Sign-in with the shared Vyostra account, session cookie, `/api/me` and Account page
- [x] Payments confirmed by a schedule, with no webhook
- [x] Device approval, licence check, install tokens and gated downloads (Orion parity)
- [ ] Publish the first Vyostra Edits MCP release to the releases bucket
- [x] Move to edits.vyostra.com
- [ ] Edits app client in the Vyostra user pool, and the `COGNITO_*` variables on the Lambda
- [ ] Point `INSTALL_COMMANDS` in `frontend/src/content/site-content.ts` at the real installer URLs
- [ ] Email the licence key after payment (e.g. SES); for now it's shown on screen and stored
- [ ] Re-check the comparison table against each competitor's current pricing
- [ ] Have the legal copy in `frontend/src/content/legal-content.ts` reviewed

---

<sub>© 2026 Vyostra. All rights reserved. Vyostra Edits is not made by, or affiliated with, Anthropic or OpenAI.</sub>
