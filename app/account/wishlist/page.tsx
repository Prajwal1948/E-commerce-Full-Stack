"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Heart } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { ProductCard, type ProductCardData } from "@/components/products/product-card";
import { useCart } from "@/components/cart/cart-context";

export default function WishlistPage() {
  const { wishlistIds } = useCart();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["wishlist-page", Array.from(wishlistIds).join(",")],
    queryFn: async () => {
      const res = await fetch("/api/wishlist");
      if (!res.ok) return [];
      const json = await res.json();
      return (json.data ?? []) as Array<{ id: string; product: ProductCardData }>;
    },
  });

  React.useEffect(() => {
    refetch();
  }, [wishlistIds, refetch]);

  const items = data ?? [];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="space-y-1">
          <Link
            href="/account"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Account
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">My Wishlist</h1>
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading wishlist...</p>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card p-12 text-center">
            <Heart className="h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-lg font-semibold">Your wishlist is empty</p>
            <p className="text-sm text-muted-foreground mt-1">
              Tap the heart icon on any product to save it here.
            </p>
            <Button asChild variant="gradient" className="mt-5">
              <Link href="/products">Explore Products</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((w) => (
              <ProductCard key={w.id} product={w.product} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

