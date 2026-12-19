"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Zap,
  ZoomIn,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useCart } from "@/components/cart/cart-context";
import { calculateDiscountPercent, formatMoney } from "@/lib/currency";
import { ProductCard, type ProductCardData } from "@/components/products/product-card";
import { cn } from "@/lib/utils";

export interface ProductDetailData {
  id: string;
  name: string;
  slug: string;
  description: string;
  specs: string;
  brand: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  ratingAvg: number;
  reviewCount: number;
  isDealOfDay: boolean;
  category: { id: string; name: string; slug: string };
  images: Array<{ id: string; url: string; alt: string }>;
  variants: Array<{
    id: string;
    name: string;
    sku: string;
    color: string | null;
    size: string | null;
    priceDelta: number;
    stock: number;
  }>;
}

export function ProductDetailClient({
  product,
  relatedProducts,
  reviewsSlot,
}: {
  product: ProductDetailData;
  relatedProducts: ProductCardData[];
  reviewsSlot?: React.ReactNode;
}) {
  const router = useRouter();
  const { addItem, wishlistIds, toggleWishlist } = useCart();

  const [selectedImageIdx, setSelectedImageIdx] = React.useState(0);
  const [zoomOpen, setZoomOpen] = React.useState(false);
  const [selectedVariantId, setSelectedVariantId] = React.useState<string | null>(
    product.variants[0]?.id ?? null
  );
  const [quantity, setQuantity] = React.useState(1);

  const activeVariant = React.useMemo(
    () => product.variants.find((v) => v.id === selectedVariantId) ?? null,
    [product.variants, selectedVariantId]
  );

  const effectivePrice = product.price + (activeVariant?.priceDelta ?? 0);
  const effectiveCompare = product.compareAtPrice
    ? product.compareAtPrice + (activeVariant?.priceDelta ?? 0)
    : null;
  const discount = calculateDiscountPercent(effectivePrice, effectiveCompare);
  const availableStock = activeVariant
    ? Math.min(product.stock, activeVariant.stock)
    : product.stock;

  const isSaved = wishlistIds.has(product.id);
  const parsedSpecs = React.useMemo(() => {
    try {
      return JSON.parse(product.specs) as Record<string, string>;
    } catch {
      return {};
    }
  }, [product.specs]);

  const activeImage =
    product.images[selectedImageIdx] ??
    product.images[0] ?? {
      url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
      alt: product.name,
    };

  async function handleAddToCart(redirectToCheckout = false) {
    const ok = await addItem({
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
      variant: activeVariant
        ? {
            id: activeVariant.id,
            name: activeVariant.name,
            priceDelta: activeVariant.priceDelta,
            stock: activeVariant.stock,
          }
        : null,
      quantity,
      openMiniCart: !redirectToCheckout,
    });

    if (ok && redirectToCheckout) {
      router.push("/checkout");
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-16">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-foreground">Products</Link>
        <span>/</span>
        <Link
          href={`/products?category=${product.category.slug}`}
          className="hover:text-foreground"
        >
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-foreground">{product.name}</span>
      </nav>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="space-y-4 lg:col-span-6">
          <div
            onClick={() => setZoomOpen(true)}
            className="group relative aspect-[4/3] cursor-zoom-in overflow-hidden rounded-3xl border border-border bg-muted"
          >
            <Image
              src={activeImage.url}
              alt={activeImage.alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-card/85 text-foreground shadow-sm backdrop-blur-md">
              <ZoomIn className="h-4 w-4" />
            </div>
            {discount > 0 && (
              <Badge className="absolute left-4 top-4 bg-rose-600 text-white">
                Save {discount}%
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-4 gap-3">
            {product.images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setSelectedImageIdx(idx)}
                className={cn(
                  "relative aspect-square overflow-hidden rounded-xl border-2 bg-muted transition-all cursor-pointer",
                  idx === selectedImageIdx
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-transparent opacity-75 hover:opacity-100"
                )}
              >
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Badge variant="secondary">{product.brand}</Badge>
              <a
                href="#reviews"
                className="inline-flex items-center gap-1.5 text-sm font-medium hover:text-primary"
              >
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>{product.ratingAvg.toFixed(1)}</span>
                <span className="text-muted-foreground">
                  ({product.reviewCount} reviews)
                </span>
              </a>
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
              {product.name}
            </h1>
          </div>

          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-extrabold text-foreground">
              {formatMoney(effectivePrice)}
            </span>
            {effectiveCompare && effectiveCompare > effectivePrice && (
              <span className="text-lg text-muted-foreground line-through">
                {formatMoney(effectiveCompare)}
              </span>
            )}
            {availableStock > 5 ? (
              <Badge variant="success">In Stock</Badge>
            ) : availableStock > 0 ? (
              <Badge variant="warning">Only {availableStock} left!</Badge>
            ) : (
              <Badge variant="destructive">Out of Stock</Badge>
            )}
          </div>

          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {product.description}
          </p>

          {/* Variant Selector */}
          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-sm font-semibold">
                Select Option:{" "}
                <span className="font-normal text-muted-foreground">
                  {activeVariant?.name}
                </span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const selected = variant.id === selectedVariantId;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariantId(variant.id);
                        setQuantity(1);
                      }}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer",
                        selected
                          ? "border-primary bg-primary/10 text-primary shadow-xs"
                          : "border-border bg-card hover:bg-secondary"
                      )}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                      {variant.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex h-11 items-center rounded-xl border border-border bg-card px-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="p-2 text-muted-foreground hover:text-foreground disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-10 text-center text-sm font-bold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, availableStock), q + 1))
                  }
                  disabled={quantity >= availableStock}
                  aria-label="Increase quantity"
                  className="p-2 text-muted-foreground hover:text-foreground disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Button
                size="lg"
                variant="gradient"
                disabled={availableStock <= 0}
                onClick={() => handleAddToCart(false)}
                className="flex-1 min-w-[160px]"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </Button>

              <Button
                size="lg"
                variant="outline"
                disabled={availableStock <= 0}
                onClick={() => handleAddToCart(true)}
                className="gap-1.5"
              >
                <Zap className="h-4 w-4 text-amber-500" />
                Buy Now
              </Button>

              <Button
                size="icon"
                variant="outline"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="h-11 w-11"
              >
                <Heart
                  className={cn(
                    "h-5 w-5",
                    isSaved ? "fill-rose-500 text-rose-500" : ""
                  )}
                />
              </Button>
            </div>
          </div>

          {/* Delivery & Warranty Highlights */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-muted/40 p-4 sm:grid-cols-2">
            <div className="flex items-center gap-3 text-xs">
              <Truck className="h-5 w-5 text-primary shrink-0" />
              <div>
                <p className="font-semibold">Fast Express Dispatch</p>
                <p className="text-muted-foreground">Free shipping above ₹1,999</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0" />
              <div>
                <p className="font-semibold">30-Day Easy Returns</p>
                <p className="text-muted-foreground">100% authentic guarantee</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Description, Specifications, Reviews */}
      <Tabs defaultValue="specs" className="w-full">
        <TabsList>
          <TabsTrigger value="specs">Specifications</TabsTrigger>
          <TabsTrigger value="description">Description</TabsTrigger>
          <TabsTrigger value="shipping">Shipping & Returns</TabsTrigger>
        </TabsList>

        <TabsContent
          value="specs"
          className="rounded-2xl border border-border bg-card p-6"
        >
          <h3 className="mb-4 text-base font-semibold">Technical & Material Specs</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {Object.entries(parsedSpecs).map(([key, val]) => (
              <div
                key={key}
                className="flex items-center justify-between rounded-xl bg-muted/50 px-4 py-3 text-sm"
              >
                <span className="font-medium text-muted-foreground">{key}</span>
                <span className="font-semibold text-foreground">{val}</span>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent
          value="description"
          className="rounded-2xl border border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground"
        >
          {product.description}
        </TabsContent>

        <TabsContent
          value="shipping"
          className="rounded-2xl border border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground space-y-2"
        >
          <p>
            • Standard delivery arrives in 4–6 business days (Free on orders over ₹1,999).
          </p>
          <p>• Express priority delivery arrives in 1–2 business days for ₹249.</p>
          <p>• Hassle-free 30-day return & replacement window for unused items.</p>
        </TabsContent>
      </Tabs>

      {/* Reviews Section Slot */}
      <section id="reviews">{reviewsSlot}</section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-bold tracking-tight">Related Products</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Zoom Dialog */}
      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-w-3xl p-2">
          <DialogTitle className="sr-only">{product.name} Zoomed View</DialogTitle>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted">
            <Image
              src={activeImage.url}
              alt={activeImage.alt}
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

