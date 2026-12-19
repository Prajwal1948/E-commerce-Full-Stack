"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Bookmark,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/components/cart/cart-context";
import { formatMoney } from "@/lib/currency";
import { calculateOrderTotals } from "@/lib/pricing";

export default function CartPage() {
  const {
    activeItems,
    savedItems,
    updateQuantity,
    toggleSaveForLater,
    removeItem,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = React.useState("");
  const [applyingCoupon, setApplyingCoupon] = React.useState(false);

  const pricing = React.useMemo(
    () =>
      calculateOrderTotals({
        items: activeItems.map((i) => ({
          unitPrice: i.product.price + (i.variant?.priceDelta ?? 0),
          quantity: i.quantity,
        })),
        coupon: appliedCoupon
          ? {
              code: appliedCoupon.code,
              discountType: appliedCoupon.discountType,
              discountValue: appliedCoupon.discountValue,
              minOrderAmount: 0,
              isActive: true,
            }
          : null,
        shippingMethod: "STANDARD",
      }),
    [activeItems, appliedCoupon]
  );

  async function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    const ok = await applyCoupon(couponInput);
    if (ok) setCouponInput("");
    setApplyingCoupon(false);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Shopping Cart</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review your items, apply promo codes, or save items for later.
          </p>
        </div>

        {activeItems.length === 0 && savedItems.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
              <ShoppingBag className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold">Your cart is currently empty</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Explore our curated collection of electronics, fashion, and home essentials.
            </p>
            <Button asChild variant="gradient" className="mt-6">
              <Link href="/products">Start Shopping</Link>
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Cart Items & Saved For Later */}
            <div className="space-y-8 lg:col-span-8">
              <Card>
                <CardHeader>
                  <CardTitle>Cart Items ({activeItems.length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {activeItems.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      No active items in your cart. Move saved items back or keep browsing!
                    </p>
                  ) : (
                    activeItems.map((item) => {
                      const unit = item.product.price + (item.variant?.priceDelta ?? 0);
                      const img =
                        item.product.images[0]?.url ??
                        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=300&q=80";

                      return (
                        <div
                          key={item.id}
                          className="flex flex-col gap-4 rounded-2xl border border-border p-4 sm:flex-row sm:items-center"
                        >
                          <Link
                            href={`/products/${item.product.slug}`}
                            className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-muted"
                          >
                            <Image
                              src={img}
                              alt={item.product.name}
                              fill
                              sizes="96px"
                              className="object-cover"
                            />
                          </Link>

                          <div className="flex-1 space-y-1">
                            <p className="text-xs font-semibold uppercase text-muted-foreground">
                              {item.product.brand}
                            </p>
                            <Link
                              href={`/products/${item.product.slug}`}
                              className="text-base font-semibold hover:text-primary"
                            >
                              {item.product.name}
                            </Link>
                            {item.variant && (
                              <p className="text-xs text-muted-foreground">
                                Variant: {item.variant.name}
                              </p>
                            )}
                            <p className="text-sm font-medium text-primary">
                              {formatMoney(unit)} each
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 sm:flex-col sm:items-end">
                            <div className="inline-flex items-center rounded-xl border border-border bg-background">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity - 1)
                                }
                                disabled={item.quantity <= 1}
                                aria-label="Decrease quantity"
                                className="p-2 text-muted-foreground hover:text-foreground disabled:opacity-40 cursor-pointer"
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <span className="min-w-8 text-center text-sm font-semibold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity + 1)
                                }
                                aria-label="Increase quantity"
                                className="p-2 text-muted-foreground hover:text-foreground cursor-pointer"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>

                            <span className="text-base font-bold">
                              {formatMoney(unit * item.quantity)}
                            </span>

                            <div className="flex items-center gap-3 text-xs">
                              <button
                                type="button"
                                onClick={() => toggleSaveForLater(item.id, true)}
                                className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary cursor-pointer"
                              >
                                <Bookmark className="h-3.5 w-3.5" />
                                Save for later
                              </button>
                              <button
                                type="button"
                                onClick={() => removeItem(item.id)}
                                className="inline-flex items-center gap-1 text-muted-foreground hover:text-destructive cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>

              {/* Saved for later */}
              {savedItems.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Saved for Later ({savedItems.length})</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {savedItems.map((item) => {
                      const img =
                        item.product.images[0]?.url ??
                        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=300&q=80";
                      return (
                        <div
                          key={item.id}
                          className="flex gap-3 rounded-xl border border-border p-3"
                        >
                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                            <Image
                              src={img}
                              alt={item.product.name}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0 space-y-1">
                            <p className="truncate text-sm font-semibold">
                              {item.product.name}
                            </p>
                            <p className="text-xs font-medium text-primary">
                              {formatMoney(item.product.price)}
                            </p>
                            <div className="flex gap-2 pt-1">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => toggleSaveForLater(item.id, false)}
                              >
                                Move to Cart
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removeItem(item.id)}
                              >
                                Remove
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <form onSubmit={handleApplyCoupon} className="space-y-2">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Coupon (e.g. WELCOME10)"
                          className="pl-9 uppercase"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                        />
                      </div>
                      <Button
                        type="submit"
                        variant="outline"
                        disabled={applyingCoupon || activeItems.length === 0}
                      >
                        Apply
                      </Button>
                    </div>
                    {appliedCoupon && (
                      <div className="flex items-center justify-between rounded-xl bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-400">
                        <span>
                          <strong>{appliedCoupon.code}</strong> applied (
                          {appliedCoupon.description})
                        </span>
                        <button
                          type="button"
                          onClick={removeCoupon}
                          aria-label="Remove coupon"
                          className="cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </form>

                  <Separator />

                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">{formatMoney(pricing.subtotal)}</span>
                    </div>
                    {pricing.discount > 0 && (
                      <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                        <span>Coupon Discount</span>
                        <span>-{formatMoney(pricing.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Estimated Tax (18% GST)</span>
                      <span className="font-medium">{formatMoney(pricing.tax)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="font-medium">
                        {pricing.shippingCost === 0
                          ? "Free"
                          : formatMoney(pricing.shippingCost)}
                      </span>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between text-base font-bold">
                    <span>Estimated Total</span>
                    <span className="text-xl text-primary">
                      {formatMoney(pricing.total)}
                    </span>
                  </div>

                  <Button
                    asChild
                    variant="gradient"
                    size="lg"
                    className="w-full"
                    disabled={activeItems.length === 0}
                  >
                    <Link
                      href={
                        appliedCoupon
                          ? `/checkout?coupon=${encodeURIComponent(appliedCoupon.code)}`
                          : "/checkout"
                      }
                    >
                      Proceed to Checkout
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
