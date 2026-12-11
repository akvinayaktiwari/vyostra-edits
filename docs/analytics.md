# Analytics and ad tracking

Two tools, fired together from `frontend/src/lib/conversions.ts` so they always agree:

- **Google Analytics 4**: on when `VITE_GA_MEASUREMENT_ID` is set in `frontend/.env.production` (a public `G-…` id).
  Empty means off. Never tracks `/approve`, `/account` or `/api`.
- **Meta Pixel**: on when `VITE_META_PIXEL_ID` is set.

## Events

| GA4 event | When | Meta Pixel |
|---|---|---|
| `page_view` | every route change (with `content_group`) | `PageView` (+ `ViewContent` on `/`) |
| `begin_checkout` | checkout opens | `InitiateCheckout` |
| `purchase` | payment verified by the server; `transaction_id` = Razorpay payment id, sent once per device | `Purchase`, same id as `eventID` |
| `copy_install_command` | install command copied (`os`) | — |
| `file_download` | a release file is clicked (`file_name`) | — |
| `faq_open` | an FAQ answer is opened (`question`) | — |
| `offer_dialog_view` / `offer_dialog_accept` | launch-offer popup shown / accepted | — |

## UTM convention for ads

Tag every ad link so GA4 credits the sale to it:

```
https://edits.vyostra.com/?utm_source=facebook&utm_medium=paid_social&utm_campaign=<campaign-name>&utm_content=<ad-name>
```

Use lowercase, hyphens instead of spaces, and the same campaign name as in Ads Manager. The landing page keeps the
tags for the session, so a purchase made later in the visit is still attributed to the ad.

## GA4 property settings (done in the GA4 admin, not in code)

- Unwanted referrals: `razorpay.com`, `checkout.razorpay.com`, `api.razorpay.com`, and the Vyostra sign-in domain,
  so returning from payment or sign-in does not start a new session credited to them.
- Key events: `purchase`, `begin_checkout`, `copy_install_command`.
- Data retention: 14 months.
