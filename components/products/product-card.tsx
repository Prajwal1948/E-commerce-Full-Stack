"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/components/cart/cart-context";
import { calculateDiscountPercent, formatMoney } from "@/lib/currency";
import { cn } from "@/lib/utils";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  brand: string;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  ratingAvg: number;
  reviewCount: number;
  isDealOfDay?: boolean;
  images: Array<{ url: string; alt: string }>;
  category?: { name: string; slug: string };
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { addItem, wishlistIds, toggleWishlist } = useCart();
  const isSaved = wishlistIds.has(product.id);
  const discount = calculateDiscountPercent(product.price, product.compareAtPrice);
  const imageUrl =
    product.images[0]?.url ??
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80";

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <Image
            src={imageUrl}
            alt={product.images[0]?.alt ?? product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {discount > 0 && (
            <Badge className="bg-rose-600 text-white shadow-sm">-{discount}%</Badge>
          )}
          {product.isDealOfDay && (
            <Badge variant="warning" className="backdrop-blur-md bg-amber-500/90 text-white">
              Deal
            </Badge>
          )}
          {product.stock === 0 && (
            <Badge variant="destructive">Out of Stock</Badge>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-card/85 text-foreground shadow-sm backdrop-blur-md transition-transform hover:scale-110 cursor-pointer"
        >
          <Heart
            className={cn(
              "h-4 w-4",
              isSaved ? "fill-rose-500 text-rose-500" : "text-muted-foreground"
            )}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium uppercase tracking-wider">{product.brand}</span>
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {product.ratingAvg.toFixed(1)}
              <span className="text-muted-foreground">({product.reviewCount})</span>
            </span>
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="line-clamp-2 text-sm font-semibold leading-snug hover:text-primary transition-colors"
          >
            {product.name}
          </Link>
        </div>

        <div className="mt-4 flex items-end justify-between gap-2">
          <div>
            <p className="text-base font-bold">{formatMoney(product.price)}</p>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <p className="text-xs text-muted-foreground line-through">
                {formatMoney(product.compareAtPrice)}
              </p>
            )}
          </div>

          <Button
            size="sm"
            variant="secondary"
            disabled={product.stock <= 0}
            onClick={() =>
              addItem({
                product: {
                  id: product.id,
                  name: product.name,
                  slug: product.slug,
                  price: product.price,
                  compareAtPrice: product.compareAtPrice,
                  stock: product.stock,
                  brand: product.brand,
                  images: product.images,
                },
                quantity: 1,
              })
            }
            className="gap-1.5 hover:bg-primary hover:text-primary-foreground"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

