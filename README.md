# OZELIS Skincare E-Commerce

Next.js App Router, TypeScript, Tailwind CSS, Prisma, and PostgreSQL.

## API Rules Per Area

1. **Storefront (`src/app/(shop)`, `src/features/shop`, `src/components`, `src/context`)**
   - Must **never** call `/api/admin/*`.
   - Public settings (`SiteSettings`, `PricingSettings`) are loaded once on the server in `src/app/(shop)/layout.tsx` (`revalidate: 300`) and provided via `PublicSettingsContext`. Do not call `/api/settings/public` on mount.
   - Logged-out visitors make **0** session/bootstrap/cart/wishlist API calls on initial load.
   - Logged-in visitors use **one** `GET /api/bootstrap` call (`Cache-Control: private, no-store`) for non-sensitive user basics, `isInfluencer`, `unreadNotificationCount`, and `wishlistIds`, plus `GET /api/cart` once per browser session.
   - Full wishlist items load only on `/wishlist`; notification lists load only when opening the bell dropdown; full profile/addresses load only on `/account` (overview), `/account/profile`, `/account/addresses`, `/account/wallet`, and `/checkout`.

2. **Admin (`src/app/admin`, `src/features/admin`)**
   - Must **never** import customer providers (`AuthContext`, `CartContext`, `WishlistContext`, `PublicSettingsContext`) or call `/api/auth/session`, `/api/bootstrap`, `/api/cart`, `/api/wishlist`, or `/api/account/*`.
   - Admin session (`/api/admin/auth/session`) is checked once in `src/app/admin/layout.tsx` (skipped on `/admin/login`).
   - Every `route.ts` under `src/app/api/admin/**` must enforce `requireAdmin` (or `requireAdminOrStaff`) on the server, except `/api/admin/auth/login`, `/api/admin/auth/logout`, and `/api/admin/auth/session`.

3. **CI / Lint Enforcement**
   - Run `npm run check:api` (also included in `npm run lint`) to verify these boundaries automatically.
   - **Pre-launch note:** `src/lib/rateLimit.ts` uses an in-memory `Map` (single-instance). Before running multiple server instances, replace it with Redis (e.g. `@upstash/ratelimit`) or a PostgreSQL rate-limit table.

## Shiprocket Webhook Setup

Set these variables in `.env` (see `.env.example`):
- `SHIPROCKET_EMAIL` — Shiprocket API User email
- `SHIPROCKET_PASSWORD` — Shiprocket API User password
- `SHIPROCKET_PICKUP_LOCATION` — Pickup nickname configured in Shiprocket (e.g. `Primary`)
- `SHIPROCKET_WEBHOOK_TOKEN` — Strong random secret used to authenticate incoming Shiprocket webhooks

In your **Shiprocket Dashboard → Settings → API → Webhooks**:
1. **Webhook URL**: `https://your-domain.com/api/webhooks/shipping` *(avoid `shiprocket` or `sr` in the URL)*
2. **Custom Header**: `x-api-key` = `<your SHIPROCKET_WEBHOOK_TOKEN>`

## Scheduled Jobs (VPS Crontab)

Protect cron endpoints with `CRON_SECRET` in `.env` and add these lines to your VPS crontab (`crontab -e`):

```cron
# Auto-approve influencer commissions 7 days after delivery (runs daily at 02:00 IST / 20:30 UTC)
30 20 * * * curl -fsS -H "Authorization: Bearer YOUR_CRON_SECRET" https://your-domain.com/api/cron/influencer-approve >/dev/null 2>&1

# Send 3-day expiry reminders to influencers (runs daily at 09:00 IST / 03:30 UTC)
30 3 * * * curl -fsS -H "Authorization: Bearer YOUR_CRON_SECRET" https://your-domain.com/api/cron/influencer-reminders >/dev/null 2>&1

# Abandoned cart reminders (runs every hour)
0 * * * * curl -fsS -H "Authorization: Bearer YOUR_CRON_SECRET" https://your-domain.com/api/cron/abandoned-carts >/dev/null 2>&1

# Cancel abandoned prepaid checkout orders older than 1 hour (runs every 15 minutes)
*/15 * * * * curl -fsS -H "Authorization: Bearer YOUR_CRON_SECRET" https://your-domain.com/api/cron/abandoned-orders >/dev/null 2>&1
```

## Razorpay Refund Webhooks (Local & Production)

Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` in `.env` (works with `rzp_test_...` test keys).

To test webhooks on localhost:
1. Run `npm run dev` on port `3000`.
2. Start ngrok: `ngrok http 3000`
3. In **Razorpay Dashboard → Developers → Webhooks → Add New Webhook**:
   - **Webhook URL**: `https://<your-ngrok-domain>/api/webhooks/razorpay`
   - **Secret**: exact value of `RAZORPAY_WEBHOOK_SECRET` in `.env`
   - **Events to enable**:
     - `refund.created`
     - `refund.processed`
     - `refund.failed`
     - `refund.speed_changed`
     - *(plus `payment.captured` and `order.paid`)*

## Cancellation, Wallet & Refund Test Checklist

- [ ] **Wallet refund**: Cancel a prepaid order → choose **Store wallet** → confirm instant credit in `/account/wallet` and `"Refunded to wallet"` banner.
- [ ] **Original payment method refund**: Cancel a Razorpay test order → choose **Original payment method** → confirm `PENDING` → `PROCESSED` via `/api/webhooks/razorpay`. *(Note: Instant-refund tests require a test payment above ₹15 and Instant Refunds enabled on the Razorpay account.)*
- [ ] **Double-click protection**: Trigger two rapid cancel requests on the same order → only one `Refund` row is created (`activeOrderId` unique guard).
- [ ] **COD cancel**: Cancel a COD order → confirm no refund prompt appears and stock is restored.
- [ ] **Cancel after shipping blocked**: Orders with `SHIPPED`+ status or an AWB hide **Cancel Order** and show `"This order has already shipped. You can request a return after delivery."`
- [ ] **Partial wallet payment**: Toggle **Use wallet balance** at checkout with partial balance → Razorpay charges only `Total - Wallet` → verify both `WALLET` and `RAZORPAY` payment rows complete, and cancelling returns wallet part to wallet + Razorpay part by chosen destination.
- [ ] **Failed refund retry / convert**: On a `FAILED` refund in Admin Order Detail, verify **Retry refund** and **Convert to wallet credit** (ADMIN only, logged in `AdminActivityLog`).
