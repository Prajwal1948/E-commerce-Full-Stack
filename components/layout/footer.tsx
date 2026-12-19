import Link from "next/link";
import { ShieldCheck, ShoppingBag, Sparkles, Truck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card text-card-foreground no-print">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Trust Badges */}
        <div className="mb-10 grid grid-cols-1 gap-4 rounded-2xl border border-border bg-background/60 p-6 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-primary">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Free Express Shipping</p>
              <p className="text-xs text-muted-foreground">On orders over ₹1,999 across India</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Verified Stripe & COD Checkout</p>
              <p className="text-xs text-muted-foreground">256-bit encrypted payments & easy returns</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Curated Authentic Brands</p>
              <p className="text-xs text-muted-foreground">60+ flagship products with verified reviews</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
                <ShoppingBag className="h-4 w-4" />
              </span>
              Shopora
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Modern curated e-commerce built for speed, clarity, and delightful everyday essentials.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold">Shop</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/products?category=electronics" className="hover:text-foreground">Electronics</Link></li>
              <li><Link href="/products?category=fashion" className="hover:text-foreground">Fashion</Link></li>
              <li><Link href="/products?category=home" className="hover:text-foreground">Home & Living</Link></li>
              <li><Link href="/products?category=beauty" className="hover:text-foreground">Beauty & Care</Link></li>
              <li><Link href="/products?category=sports" className="hover:text-foreground">Sports & Fitness</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold">Account</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/account" className="hover:text-foreground">My Profile</Link></li>
              <li><Link href="/orders" className="hover:text-foreground">Order History</Link></li>
              <li><Link href="/account/wishlist" className="hover:text-foreground">Wishlist</Link></li>
              <li><Link href="/cart" className="hover:text-foreground">Shopping Cart</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold">Developers & Admin</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/admin" className="hover:text-foreground">Admin Dashboard</Link></li>
              <li><Link href="/api-docs" className="hover:text-foreground">API Docs (OpenAPI)</Link></li>
              <li><Link href="/sitemap.xml" className="hover:text-foreground">Sitemap</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Shopora Commerce Pvt. Ltd. All rights reserved.</p>
          <p>Use code <span className="font-mono font-semibold text-primary">WELCOME10</span> for 10% off your first order.</p>
        </div>
      </div>
    </footer>
  );
}

