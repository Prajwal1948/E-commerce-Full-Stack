"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "./cart-context";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/currency";

export function MiniCartDrawer() {
  const {
    isDrawerOpen,
    closeDrawer,
    activeItems,
    subtotal,
    itemCount,
    updateQuantity,
    removeItem,
  } = useCart();

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs"
            aria-hidden="true"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            role="dialog"
            aria-label="Shopping Cart"
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-border bg-card shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-primary" />
                <h2 className="text-base font-semibold">
                  Your Cart ({itemCount})
                </h2>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={closeDrawer}
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {activeItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
                    <ShoppingBag className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="text-base font-semibold">Your cart is empty</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Discover curated tech, apparel, and home essentials.
                  </p>
                  <Button asChild variant="gradient" className="mt-6" onClick={closeDrawer}>
                    <Link href="/products">Explore Products</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeItems.map((item) => {
                    const unitPrice =
                      item.product.price + (item.variant?.priceDelta ?? 0);
                    const img =
                      item.product.images[0]?.url ??
                      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80";

                    return (
                      <div
                        key={item.id}
                        className="flex gap-3.5 rounded-xl border border-border bg-background/50 p-3"
                      >
                        <Link
                          href={`/products/${item.product.slug}`}
                          onClick={closeDrawer}
                          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted"
                        >
                          <Image
                            src={img}
                            alt={item.product.name}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </Link>
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <Link
                                href={`/products/${item.product.slug}`}
                                onClick={closeDrawer}
                                className="line-clamp-1 text-sm font-medium hover:text-primary"
                              >
                                {item.product.name}
                              </Link>
                              {item.variant && (
                                <p className="text-xs text-muted-foreground">
                                  {item.variant.name}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              aria-label={`Remove ${item.product.name}`}
                              className="text-muted-foreground hover:text-destructive cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-2 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-lg border border-border bg-card">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity - 1)
                                }
                                disabled={item.quantity <= 1}
                                aria-label="Decrease quantity"
                                className="p-1.5 text-muted-foreground hover:text-foreground disabled:opacity-40 cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-7 text-center text-xs font-semibold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity + 1)
                                }
                                aria-label="Increase quantity"
                                className="p-1.5 text-muted-foreground hover:text-foreground cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <span className="text-sm font-semibold">
                              {formatMoney(unitPrice * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {activeItems.length > 0 && (
              <div className="border-t border-border bg-card p-5 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="text-lg font-bold">{formatMoney(subtotal)}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Taxes, coupons, and free shipping eligibility calculated at checkout.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Button asChild variant="outline" onClick={closeDrawer}>
                    <Link href="/cart">View Cart</Link>
                  </Button>
                  <Button asChild variant="gradient" onClick={closeDrawer}>
                    <Link href="/checkout">Checkout</Link>
                  </Button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

