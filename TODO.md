# Shopora — E-Commerce Full-Stack Progress Tracker

## Phase 1: Scaffold, Config, Prisma Schema, Migrations, Seed
- [x] Scaffold Next.js 15 App Router + TypeScript + Tailwind CSS v4
- [x] Install core dependencies (Prisma 6, Auth.js v5, Stripe, Zod, TanStack Query, Framer Motion, Recharts, Lucide, Radix/shadcn)
- [x] Configure `next.config.ts` (Unsplash remote patterns), `.env.example`, `.env`, Prettier, Vitest, Playwright
- [x] Design & migrate Prisma schema (`User`, `Account`, `Session`, `Address`, `Category`, `Product`, `ProductImage`, `ProductVariant`, `Cart`, `CartItem`, `Wishlist`, `Order`, `OrderItem`, `Payment`, `Review`, `ReviewHelpful`, `Coupon`) with Postgres/SQLite `DATABASE_URL` switch
- [x] Create `prisma/seed.ts` (1 admin, 10 customers, 8 categories, 64 products with Unsplash URLs, 245 reviews, 320 historical orders) and verify seed
- [x] Verify build, lint, and DB seed

## Phase 2: Auth + Middleware + Role Guards
- [x] Configure Auth.js v5 (`auth.ts`, `auth.config.ts`) with Credentials (email/password + bcrypt) + optional Google OAuth + JWT sessions + role (`CUSTOMER`, `ADMIN`)
- [x] Create `/api/auth/[...nextauth]`, `/api/auth/register`, `/api/auth/forgot-password`, `/api/auth/reset-password` with Zod validation & rate limiting
- [x] Implement `middleware.ts` protecting `/account`, `/checkout`, `/orders`, `/admin` and enforcing `ADMIN` role on `/admin` and `/api/admin/*`
- [x] Build `/login`, `/register`, `/forgot-password`, `/reset-password` pages
- [x] Verify auth flows, typecheck, lint

## Phase 3: Catalog APIs + Landing Page + Product List / Detail
- [x] Build shared API response helpers (`{ data, error, meta }`), centralized error handler, currency formatting (`INR` default + `USD` switch via `Intl.NumberFormat`)
- [x] Build `/api/categories`, `/api/products`, `/api/products/[id]`, `/api/newsletter`
- [x] Build shadcn/ui primitives & design system tokens (glassmorphism navbar, dark/light mode toggle, Framer Motion animations, skeleton loaders)
- [x] Build Landing Page (`/`): Hero carousel, Featured Categories, Trending Products, New Arrivals, Deals of the Day countdown, Top-Rated, Testimonials, Newsletter, Rich Footer
- [x] Build `/products` (URL-synced filters: category, price slider, rating, brand, in-stock, sorting, pagination) and `/products/[slug]` (image gallery with zoom, variants, Add to Cart, Buy Now, Wishlist, tabs, related products)
- [x] Verify catalog APIs, typecheck, lint

## Phase 4: Cart + Wishlist
- [x] Build `/api/cart` (GET, POST, PATCH, DELETE), `/api/cart/merge`, `/api/wishlist`, `/api/coupons/validate` with server-side stock checks
- [x] Build client cart context / integration (DB for logged-in, `localStorage` for guests, merge on login)
- [x] Build slide-over Mini Cart drawer & full `/cart` page (quantity update, remove, save for later, coupon code `WELCOME10`, totals breakdown)
- [x] Verify cart/wishlist flows, typecheck, lint

## Phase 5: Checkout + Stripe + Webhooks + Orders
- [x] Create Payment Provider interface (`lib/payments/provider.ts`) with Stripe implementation (`stripe.ts`) and Razorpay-ready structure, plus Cash on Delivery
- [x] Build `/api/addresses`, `/api/checkout`, `/api/orders`, `/api/orders/[id]`, `/api/webhooks/stripe` (transactional PAID status & stock decrement, mock/Resend email)
- [x] Build `/checkout` multi-step flow (Address CRUD, Shipping, Payment, Review), `/checkout/mock-stripe`, `/checkout/success`, `/checkout/cancel`, `/orders/[id]/invoice` (printable)
- [x] Verify checkout, typecheck, lint

## Phase 6: Reviews + Customer Account Pages
- [x] Build `/api/reviews` (GET, POST, PATCH, DELETE — verified purchase check), `/api/reviews/[id]/helpful`, and `/api/account`
- [x] Build product page Reviews section (rating breakdown bars, pagination, verified purchase badge, helpful votes, add/edit/delete own review)
- [x] Build `/account`, `/account/addresses`, `/account/wishlist`, `/orders`, `/orders/[id]` (profile edit, password change, order status timeline, cancel order)
- [x] Verify reviews & account flows, typecheck, lint

## Phase 7: Admin Dashboard + Reports + CSV Export
- [x] Build `/api/admin/stats`, `/api/admin/orders`, `/api/admin/customers`, `/api/admin/reviews`, `/api/admin/coupons`, `/api/admin/reports/export`
- [x] Build `/admin` dashboard: KPI cards with period-over-period % change, Recharts visualizations (Revenue daily/weekly/monthly, Orders by status, Sales by category, Top 5 products, New customers), date-range filter
- [x] Build Admin management tabs/tables with search, sort, pagination: Orders, Products CRUD, Customers, Reviews moderation, Coupons CRUD, Low-stock alerts, CSV export
- [x] Verify admin flows, typecheck, lint

## Phase 8: Polish UI, Accessibility, SEO, OpenAPI, Tests, README
- [x] Build `/api/openapi` and `/api-docs` interactive OpenAPI/Swagger page
- [x] Add `sitemap.xml`, `robots.txt`, OpenGraph metadata, error boundaries, `loading.tsx`, `not-found.tsx`
- [x] Write Vitest unit tests (`tests/unit/pricing.test.ts`) and Playwright E2E tests (`tests/e2e/shopora.spec.ts`)
- [x] Write comprehensive `README.md`
- [x] Run final `npm test`, `npm run lint`, `npm run build`, and browser verification screenshots
