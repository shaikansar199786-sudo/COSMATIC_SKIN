# Store - Next.js 14+ Mobile-First E-Commerce

A modern, mobile-first e-commerce boilerplate built with **Next.js 14+ (App Router)**, **TypeScript**, **Tailwind CSS**, **PostgreSQL**, and **Prisma ORM**.

---

## 🎨 Theme & Palette

The design is engineered mobile-first targeting **360px – 430px** screens, scaling smoothly to tablet (`md: 768px`) and desktop (`lg: 1024px`).

| Token     | Hex Code  | Purpose                                 |
| :-------- | :-------- | :-------------------------------------- |
| `canvas`  | `#F7F5F3` | Page background                         |
| `surface` | `#FFFFFF` | Cards, headers, bottom sheets & modals  |
| `ink`     | `#282C3F` | Primary text and dark accents           |
| `muted`   | `#7E818C` | Secondary text, captions, placeholders  |
| `line`    | `#EAEAEC` | Dividers, borders, subtle lines         |
| `brand`   | `#FF3F6C` | Vibrant primary brand & action accent   |

---

## 📁 Project Structure

```text
store/
├── .env.example                      # Environment variables template
├── README.md                         # Project documentation and setup guide
├── next.config.mjs                   # Next.js configuration
├── package.json                      # Dependencies and lifecycle scripts
├── postcss.config.mjs                # PostCSS configuration for Tailwind CSS
├── tailwind.config.ts                # Tailwind design tokens and breakpoints
├── tsconfig.json                     # TypeScript compiler configuration
├── prisma/
│   ├── schema.prisma                 # Database schema models (PostgreSQL)
│   └── seed.ts                       # Database seeding placeholder script
├── public/
│   └── images/
│       └── .gitkeep                  # Public static assets placeholder
└── src/
    ├── middleware.ts                 # Route middleware (protects /admin by ADMIN role)
    ├── app/
    │   ├── globals.css               # Base Tailwind CSS rules
    │   ├── layout.tsx                # App root layout
    │   ├── (auth)/
    │   │   └── login/
    │   │       └── page.tsx          # Login authentication page
    │   ├── (shop)/
    │   │   ├── layout.tsx            # Shop layout (TopBar + BottomNav + Footer)
    │   │   ├── page.tsx              # Store home page
    │   │   ├── account/
    │   │   │   └── page.tsx          # User account overview
    │   │   ├── bag/
    │   │   │   └── page.tsx          # Shopping bag / cart page
    │   │   ├── checkout/
    │   │   │   └── page.tsx          # Checkout process
    │   │   ├── orders/
    │   │   │   ├── page.tsx          # Order history
    │   │   │   └── [id]/
    │   │   │       └── page.tsx      # Order details & tracking
    │   │   ├── products/
    │   │   │   ├── page.tsx          # Product listing page
    │   │   │   └── [slug]/
    │   │   │       └── page.tsx      # Product detail page
    │   │   ├── search/
    │   │   │   └── page.tsx          # Search & discovery page
    │   │   └── wishlist/
    │   │       └── page.tsx          # Saved items wishlist
    │   ├── admin/
    │   │   ├── layout.tsx            # Admin layout (Desktop sidebar + Mobile drawer)
    │   │   ├── page.tsx              # Admin dashboard overview
    │   │   ├── customers/
    │   │   │   └── page.tsx          # Customer management
    │   │   ├── offers/
    │   │   │   └── page.tsx          # Discounts & coupon management
    │   │   ├── orders/
    │   │   │   └── page.tsx          # Store orders overview
    │   │   ├── products/
    │   │   │   └── page.tsx          # Catalog product management
    │   │   ├── revenue/
    │   │   │   └── page.tsx          # Revenue & analytics reports
    │   │   ├── shiprocket/
    │   │   │   └── page.tsx          # Shiprocket courier logistics
    │   │   └── stock/
    │   │       └── page.tsx          # Inventory & variant stock
    │   └── api/
    │       ├── admin/
    │       │   └── route.ts          # Admin metrics API
    │       ├── auth/
    │       │   └── route.ts          # Auth session API
    │       ├── cart/
    │       │   └── route.ts          # Cart management API
    │       ├── offers/
    │       │   └── route.ts          # Promotional coupons API
    │       ├── orders/
    │       │   └── route.ts          # Order processing API
    │       ├── payments/
    │       │   └── route.ts          # Razorpay payment orders API
    │       ├── products/
    │       │   └── route.ts          # Catalog products API
    │       └── webhooks/
    │           ├── razorpay/
    │           │   └── route.ts      # Razorpay payment status webhook
    │           └── shiprocket/
    │               └── route.ts      # Shiprocket tracking status webhook
    ├── components/
    │   ├── admin/
    │   │   ├── Charts.tsx            # Admin visualization charts
    │   │   ├── DataTable.tsx         # Generic administrative data table
    │   │   ├── StatCard.tsx          # KPI metric card
    │   │   └── index.ts              # Admin components export barrel
    │   ├── layout/
    │   │   ├── BottomNav.tsx         # Sticky bottom navigation (mobile)
    │   │   ├── Footer.tsx            # Footer
    │   │   ├── TopBar.tsx            # Top header bar
    │   │   └── index.ts              # Layout components export barrel
    │   ├── product/
    │   │   ├── PriceTag.tsx          # Price & discount component
    │   │   ├── ProductCard.tsx       # Standard product item card
    │   │   ├── ProductGrid.tsx       # Responsive mobile-first product grid
    │   │   ├── SizeSelector.tsx      # Size variant picker
    │   │   └── index.ts              # Product components export barrel
    │   └── ui/
    │       ├── Badge.tsx             # Status badge
    │       ├── Button.tsx            # Themed button (primary, secondary, outline, ghost)
    │       ├── Input.tsx             # Form input field
    │       ├── Sheet.tsx             # Bottom drawer sheet (mobile) / modal
    │       ├── Skeleton.tsx          # Shimmer loading placeholder
    │       └── index.ts              # UI components export barrel
    ├── hooks/
    │   └── index.ts                  # Client hooks (useCart, useWishlist)
    ├── lib/
    │   ├── auth.ts                   # Auth session utility stubs
    │   ├── db.ts                     # Prisma client singleton
    │   ├── razorpay.ts               # Razorpay helper methods
    │   ├── shiprocket.ts             # Shiprocket logistics helper methods
    │   └── utils.ts                  # Helper utilities (cn, formatPrice)
    └── types/
        └── index.ts                  # Shared TypeScript definitions
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v18.17+ or v20+ (v22 supported)
- **PostgreSQL**: Local instance or hosted provider (Supabase, Neon, Railway)

### 2. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Update the connection string in `.env`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/store_db?schema=public"
AUTH_SECRET="your-super-secret-auth-key-change-this"
RAZORPAY_KEY_ID="rzp_test_your_key_id"
RAZORPAY_KEY_SECRET="your_razorpay_key_secret"
SHIPROCKET_EMAIL="your-email@example.com"
SHIPROCKET_PASSWORD="your-shiprocket-password"
CLOUDINARY_URL="cloudinary://api_key:api_secret@cloud_name"
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Database Setup (Prisma)
Generate Prisma Client:
```bash
npm run prisma:generate
```

Push schema migrations to PostgreSQL:
```bash
npm run prisma:migrate
```

Seed database (optional):
```bash
npm run prisma:seed
```

Open Prisma Studio:
```bash
npm run prisma:studio
```

### 5. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the shop, or [http://localhost:3000/admin](http://localhost:3000/admin) to view the admin dashboard.

---

## 📜 Available NPM Scripts

| Command                  | Description                                            |
| :----------------------- | :----------------------------------------------------- |
| `npm run dev`            | Runs Next.js development server on port 3000           |
| `npm run build`          | Creates an optimized production build                  |
| `npm run start`          | Runs Next.js in production mode                        |
| `npm run lint`           | Runs Next.js ESLint checks                             |
| `npm run prisma:generate`| Generates Prisma Client types                          |
| `npm run prisma:migrate` | Runs database migrations with Prisma                   |
| `npm run prisma:studio`  | Launches Prisma visual database browser GUI            |
| `npm run prisma:seed`    | Executes database seed script (`prisma/seed.ts`)       |

---

## 🚀 Go-Live Checklist (Switching from MOCK to LIVE)

OZELIS uses a **Provider Switch Architecture** (`src/lib/providers/`). Every external integration automatically runs in mock mode when credentials are set to `"mock"`, allowing complete local testing without external API keys.

To activate production services, simply replace the mock values in your `.env` file — **zero code changes required**:

### 1. SMS & OTP (MSG91)
- [ ] Create an account at [control.msg91.com](https://control.msg91.com)
- [ ] In `.env`, set:
  ```env
  MSG91_AUTH_KEY="your_real_auth_key"
  MSG91_TEMPLATE_ID="your_approved_dlt_otp_template_id"
  MSG91_SENDER_ID="OZELIS"
  ```
- *Effect:* Live 6-digit OTPs will be delivered via SMS; dev code bypass `123456` is disabled in production.

### 2. Payments (Razorpay)
- [ ] Sign up at [dashboard.razorpay.com](https://dashboard.razorpay.com) and complete KYC
- [ ] In `.env`, set:
  ```env
  RAZORPAY_KEY_ID="rzp_live_..."
  RAZORPAY_KEY_SECRET="..."
  RAZORPAY_WEBHOOK_SECRET="..."
  ```
- [ ] Add webhook URL in Razorpay Dashboard: `https://your-domain.com/api/payments/webhook` with events `payment.captured` and `order.paid`.
- *Effect:* Checkout launches real Razorpay modal with UPI, Cards, Netbanking, and Wallets.

### 3. Email (Resend)
- [ ] Sign up at [resend.com](https://resend.com) and verify your sending domain (e.g., `ozelis.in`)
- [ ] In `.env`, set:
  ```env
  RESEND_API_KEY="re_..."
  EMAIL_FROM="OZELIS <care@ozelis.in>"
  ```
- *Effect:* Order confirmation receipts and abandoned cart reminders are sent via real SMTP/Resend.

### 4. WhatsApp Notifications (Meta Cloud API)
- [ ] Set up a WhatsApp Business account on [developers.facebook.com](https://developers.facebook.com)
- [ ] In `.env`, set:
  ```env
  WHATSAPP_TOKEN="EAA..."
  WHATSAPP_PHONE_NUMBER_ID="10..."
  ```
- *Effect:* WhatsApp order updates and recovery alerts go directly to customers' WhatsApp numbers.

### 5. Shipping & Courier (Shiprocket)
- [ ] Register on [shiprocket.in](https://app.shiprocket.in)
- [ ] In `.env`, set:
  ```env
  SHIPROCKET_EMAIL="your_shiprocket_email"
  SHIPROCKET_PASSWORD="your_shiprocket_password"
  SHIPROCKET_PICKUP_LOCATION="Primary"
  ```
- [ ] Add courier webhook in Shiprocket: `https://your-domain.com/api/webhooks/shipping`
- *Effect:* When an order is marked `PACKED` in admin, real BlueDart/Delhivery AWBs are automatically generated.

### 6. Cron Schedule (Vercel)
- [ ] In production, ensure `CRON_SECRET` is set in Vercel project environment variables.
- [ ] Vercel automatically runs `/api/cron/abandoned-carts` every 15 minutes as defined in `vercel.json`.


