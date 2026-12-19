<<<<<<< HEAD
# Shopora — Production-Style Full-Stack E-Commerce Platform

**Shopora** is a complete, production-style full-stack e-commerce web application built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Prisma ORM** (PostgreSQL & SQLite switchable), **Auth.js v5**, **Stripe Checkout**, **TanStack Query**, **Framer Motion**, and **Recharts**.

Designed as an end-to-end modern retail platform, Shopora combines a responsive glassmorphism storefront, real-time search & filtering, persistent guest-to-user cart merging, coupon engine, multi-step checkout with Stripe webhooks & Cash on Delivery, verified buyer reviews, printable tax invoices, and a full Admin analytics & inventory command center.

---

## Key Features

### Storefront & Catalog
- **Sticky Glassmorphism Navbar:** Debounced live product search suggestions, category menu, dark/light mode toggle (`next-themes`), wishlist badge, slide-over mini-cart drawer, and account menu.
- **Curated Landing Page (`/`):** Animated hero carousel, 8 featured category cards, live Deals of the Day countdown timer, Trending Now, New Arrivals, Top-Rated Picks, customer testimonials, and newsletter signup.
- **Filterable Catalog (`/products`):** URL-synced filters for category, price range slider, minimum rating, brand multi-select, in-stock toggle, sorting (`popularity`, `newest`, `price_asc`, `price_desc`, `rating`), and pagination.
- **Product Detail (`/products/[slug]`):** Multi-image gallery with zoom lightbox, variant selector (color/size with stock & price delta), quantity controls, Add to Cart, Buy Now, Wishlist toggle, technical specs tabs, and related products.

### Cart, Wishlist & Coupons
- **Hybrid Persistent Cart:** Stored in `localStorage` for guests and PostgreSQL/SQLite for authenticated users, with automatic merging via `/api/cart/merge` on login.
- **Mini-Cart Drawer & Full `/cart` Page:** Quantity updates, save-for-later, item removal, server-side stock validation on every change, and coupon validation (`WELCOME10`, `SHOPORA20`, `FLAT500`).

### Checkout, Payments & Orders
- **4-Step Checkout (`/checkout`):** Saved address CRUD, Standard/Express shipping selection, Stripe Card Checkout or Cash on Delivery (COD), and order review with server-side price & stock recomputation.
- **Swappable Payment Provider Interface:** Payment processing abstracted behind `PaymentProvider` (`lib/payments/provider.ts`) with Stripe implemented (`lib/payments/stripe.ts`), a Razorpay-ready adapter (`lib/payments/index.ts`), and a built-in Stripe Test Mode simulator (`/checkout/mock-stripe`) when using placeholder keys.
- **Atomic Webhook Fulfillment (`/api/webhooks/stripe`):** Marks orders `PAID`, decrements product & variant stock, updates sales counts, clears active cart items, and triggers order confirmation emails (Resend or console mock).
- **Order Tracking & Invoices (`/orders`, `/orders/[id]`, `/orders/[id]/invoice`):** Status timeline, unshipped order cancellation with automatic stock restoration, and printable tax invoices.

### Verified Reviews & Customer Account
- **Verified Purchase Reviews:** Rating summary with bar breakdown, pagination, helpful vote toggling, and review creation/editing restricted to customers who purchased the product.
- **Account Portal (`/account`, `/account/addresses`, `/account/wishlist`):** Profile editing, password updates, saved addresses, and wishlist management.

### Admin Command Center (`/admin`)
- **KPI Cards & Period Deltas:** Total Revenue, Total Orders, Customers, Average Order Value, and Conversion Estimate with period-over-period percentage change.
- **Interactive Recharts Analytics:** Revenue Over Time (daily/weekly/monthly toggle), Orders by Status, Sales by Category, New Customers Trend, Top 5 Bestselling Products, and Low-Stock Alerts.
- **Operations & CSV Export:** Searchable/paginated tables for Orders (status updates), Products (CRUD + publish toggle), Customers, Reviews moderation, Coupons CRUD, and downloadable CSV sales reports (`/api/admin/reports/export`).

---

## Architecture Overview

```mermaid
flowchart LR
  Client["Next.js App Router UI (SSR + TanStack Query + Framer Motion)"]
  MW["Edge Middleware (Auth.js JWT + Role Guards)"]
  API["REST Route Handlers (/app/api/* + Zod Validation)"]
  Pay["PaymentProvider Interface (Stripe / Razorpay-ready / COD)"]
  DB["Prisma ORM (PostgreSQL / SQLite)"]
  Webhook["Stripe Webhook (/api/webhooks/stripe)"]

  Client --> MW --> API
  API --> DB
  API --> Pay
  Pay --> Webhook --> DB
```

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 15 (App Router, Turbopack), React 19, TypeScript (strict) |
| **Styling & UI** | Tailwind CSS v4, Radix UI primitives, Lucide icons, Framer Motion, Sonner |
| **Database & ORM** | Prisma 6 (SQLite for quick local dev, PostgreSQL via `DATABASE_URL` switch) |
| **Authentication** | Auth.js v5 (`next-auth@beta`) with Credentials (`bcryptjs`) + Google OAuth, JWT |
| **Payments** | Stripe SDK behind `PaymentProvider` interface + Webhook handler + COD |
| **Data & Validation** | Zod on all API inputs, TanStack Query on client, Recharts for charts |
| **Testing & Docs** | Vitest (unit), Playwright (E2E), ESLint, Prettier, OpenAPI 3.1 (`/api-docs`) |

---

## Project Structure

```text
├── app/
│   ├── api/                 # REST Route Handlers (auth, catalog, cart, checkout, webhooks, admin, openapi)
│   ├── account/             # Profile, saved addresses, and wishlist pages
│   ├── admin/               # Admin analytics dashboard & CRUD management console
│   ├── api-docs/            # Interactive OpenAPI 3.1 documentation explorer
│   ├── cart/                # Full shopping cart & coupon breakdown page
│   ├── checkout/            # Multi-step checkout, mock Stripe simulator, success & cancel pages
│   ├── orders/              # Order history, status timeline detail, and printable invoices
│   ├── products/            # Filterable product catalog & dynamic [slug] detail pages
│   └── page.tsx             # Landing page with SSR catalog sections
├── components/
│   ├── admin/               # Recharts analytics & management tables
│   ├── cart/                # CartContext (DB + localStorage merge) & slide-over MiniCartDrawer
│   ├── home/                # Hero carousel, categories, deals countdown, testimonials, newsletter
│   ├── layout/              # Sticky glassmorphism Navbar & Footer
│   ├── products/            # ProductCard, CatalogClient, ProductDetailClient, ProductReviews
│   └── ui/                  # Reusable Radix/Tailwind UI primitives
├── lib/
│   ├── orders/              # Atomic order payment & stock fulfillment helpers
│   ├── payments/            # PaymentProvider interface, Stripe implementation, Razorpay stub
│   ├── api-response.ts      # Standardized { data, error, meta } & Zod error handler
│   ├── auth-guards.ts       # requireAuth() & requireAdmin() guards
│   ├── currency.ts          # Minor-unit INR/USD conversion & Intl.NumberFormat helpers
│   └── pricing.ts           # Coupon eligibility, discount, tax, and shipping calculators
├── prisma/
│   ├── schema.prisma        # 19 relational models with performance indexes
│   └── seed.ts              # Seeds users, 8 categories, 64 products, 320 orders, 245 reviews
├── scripts/db-switch.mjs    # Syncs Prisma provider between sqlite and postgresql
└── tests/                   # Vitest unit tests & Playwright E2E test suite
```

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
By default, `.env` uses SQLite (`DATABASE_URL="file:./dev.db"`) so you can run locally immediately without provisioning PostgreSQL. To switch to PostgreSQL, update `DATABASE_URL` in `.env` and run `npm run db:switch`.

### 3. Run Database Migrations & Seed Data
```bash
npx prisma migrate dev
npx prisma db seed
```
This seeds:
- **1 Admin** (`admin@shopora.com` / `Admin@123`)
- **10 Demo Customers** (primary: `demo@shopora.com` / `Customer@123`)
- **8 Categories** (`Electronics`, `Fashion`, `Home`, `Beauty`, `Sports`, `Books`, `Toys`, `Grocery`)
- **64 Products** (3–4 Unsplash images each, variants, stock, specs)
- **4 Coupons** (`WELCOME10`, `SHOPORA20`, `FLAT500`, `EXPIRED50`)
- **320 Historical Orders** across the last 12 months
- **245 Verified Product Reviews**

### 4. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@shopora.com` | `Admin@123` |
| **Customer** | `demo@shopora.com` | `Customer@123` |

---

## Stripe CLI Webhook Testing

1. Set your real Stripe Test keys (`STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`) in `.env`.
2. Forward Stripe webhook events to your local Route Handler:
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```
3. When `STRIPE_SECRET_KEY` is left as the local placeholder, Shopora automatically routes Stripe payments through its built-in **Test Mode Checkout Simulator** (`/checkout/mock-stripe`) supporting card `4242 4242 4242 4242`.

---

## Environment Variables

| Variable | Description |
| :--- | :--- |
| `DATABASE_URL` | SQLite (`file:./dev.db`) or PostgreSQL connection string |
| `AUTH_SECRET` | Secret key for Auth.js JWT signing |
| `AUTH_URL` | Canonical auth base URL (`http://localhost:3000`) |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Optional Google OAuth credentials |
| `NEXT_PUBLIC_APP_URL` | Public URL (`http://localhost:3000`) |
| `NEXT_PUBLIC_DEFAULT_CURRENCY` | `INR` (default) or `USD` |
| `STRIPE_SECRET_KEY` | Stripe secret key (`sk_test_...`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (`pk_test_...`) |
| `STRIPE_WEBHOOK_SECRET` | Stripe CLI webhook signing secret (`whsec_...`) |
| `RESEND_API_KEY` | Optional Resend API key (falls back to console mock log) |
| `EMAIL_FROM` | Sender address for order confirmation emails |

---

## API Summary (`{ data, error, meta }`)

Interactive documentation is available at [`/api-docs`](http://localhost:3000/api-docs) and [`/api/openapi`](http://localhost:3000/api/openapi).

- **Auth:** `/api/auth/[...nextauth]`, `/api/auth/register`, `/api/auth/forgot-password`, `/api/auth/reset-password`
- **Catalog:** `/api/categories`, `/api/products`, `/api/products/[id]`
- **Cart & Wishlist:** `/api/cart`, `/api/cart/merge`, `/api/wishlist`, `/api/coupons/validate`
- **Checkout & Orders:** `/api/addresses`, `/api/checkout`, `/api/orders`, `/api/orders/[id]`, `/api/webhooks/stripe`
- **Reviews & Account:** `/api/reviews`, `/api/reviews/[id]/helpful`, `/api/account`
- **Admin:** `/api/admin/stats`, `/api/admin/orders`, `/api/admin/customers`, `/api/admin/reviews`, `/api/admin/coupons`, `/api/admin/reports/export`

---

## Testing & Quality

```bash
npm run lint        # ESLint check
npm run build       # Production Next.js build
npm test            # Vitest unit tests (pricing, coupons, currency)
npm run test:e2e    # Playwright E2E suite
```
=======
# E-commerce-Full-Stack
Shopora is a full-stack e-commerce application built with Next.js 15, TypeScript, Tailwind CSS, and Prisma. It features secure authentication, product search and filters, persistent carts, coupon management, Stripe/Razorpay payments, product reviews, invoices, and an admin dashboard with analytics and CSV exports.
>>>>>>> 4ae94af714263ec17b33bb5edf98cd27d6fc7585
