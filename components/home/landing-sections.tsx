"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Mail,
  Quote,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ProductCard, type ProductCardData } from "@/components/products/product-card";

const HERO_SLIDES = [
  {
    badge: "Flagship Collection 2026",
    title: "Curated Tech & Everyday Design",
    subtitle:
      "Studio-grade wireless audio, titanium wearables, and minimalist workspace gear crafted for clarity.",
    ctaText: "Shop Electronics",
    ctaHref: "/products?category=electronics",
    secondaryText: "Explore All Deals",
    secondaryHref: "/products?sort=popularity",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1400&q=80",
    accent: "from-indigo-600 via-violet-600 to-purple-700",
  },
  {
    badge: "Autumn / Winter Atelier",
    title: "Tailored Silhouettes & Craft Leather",
    subtitle:
      "Vegetable-tanned outerwear, Supima heavyweight tees, and nitrogen-foam sneakers built to last.",
    ctaText: "Explore Fashion",
    ctaHref: "/products?category=fashion",
    secondaryText: "Use WELCOME10",
    secondaryHref: "/products",
    image:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1400&q=80",
    accent: "from-slate-900 via-indigo-950 to-slate-800",
  },
  {
    badge: "Architectural Living",
    title: "Warm Minimalist Spaces",
    subtitle:
      "Brushed brass lighting, Belgian boucle seating, and studio stoneware designed for calm homes.",
    ctaText: "Shop Home & Living",
    ctaHref: "/products?category=home",
    secondaryText: "New Arrivals",
    secondaryHref: "/products?sort=newest",
    image:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1400&q=80",
    accent: "from-emerald-700 via-teal-800 to-slate-900",
  },
];

const TESTIMONIALS = [
  {
    name: "Aarav Mehta",
    role: "Product Designer, Bengaluru",
    quote:
      "Shopora has completely replaced three different stores for me. Everything from my KeyCraft keyboard to my desk lamp arrived within 36 hours.",
    rating: 5,
  },
  {
    name: "Neha Kapoor",
    role: "Runner & Coach, Mumbai",
    quote:
      "The verified reviews and detailed specs make choosing gear effortless. My AeroStride sneakers and cork yoga mat feel genuinely premium.",
    rating: 5,
  },
  {
    name: "Siddharth Nair",
    role: "Software Architect, Hyderabad",
    quote:
      "Zero clutter, instant Stripe checkout, and transparent order tracking. Easily the cleanest shopping experience online.",
    rating: 5,
  },
];

export interface CategoryTile {
  id: string;
  name: string;
  slug: string;
  image: string;
  _count: { products: number };
}

export function HeroCarousel() {
  const [index, setIndex] = React.useState(0);

  React.useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(id);
  }, []);

  const slide = HERO_SLIDES[index];

  return (
    <section className="relative overflow-hidden rounded-3xl border border-border/60 shadow-2xl">
      <div className={`relative min-h-[420px] sm:min-h-[480px] bg-gradient-to-br ${slide.accent} text-white`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="grid h-full min-h-[420px] sm:min-h-[480px] grid-cols-1 lg:grid-cols-12 items-center"
          >
            <div className="relative z-10 space-y-5 p-8 sm:p-12 lg:col-span-7">
              <Badge className="bg-white/15 text-white backdrop-blur-md border-white/20">
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                {slide.badge}
              </Badge>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl leading-tight">
                {slide.title}
              </h1>
              <p className="max-w-xl text-base text-white/85 sm:text-lg">
                {slide.subtitle}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild size="lg" className="bg-white text-slate-950 hover:bg-white/90">
                  <Link href={slide.ctaHref}>
                    {slide.ctaText}
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  <Link href={slide.secondaryHref}>{slide.secondaryText}</Link>
                </Button>
              </div>
            </div>

            <div className="relative hidden lg:block lg:col-span-5 h-full min-h-[480px]">
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-transparent" />
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Controls */}
        <div className="absolute bottom-5 left-8 right-8 z-20 flex items-center justify-between">
          <div className="flex gap-2">
            {HERO_SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setIndex(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === index ? "w-8 bg-white" : "w-2 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() =>
                setIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
              }
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md hover:bg-white/25 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md hover:bg-white/25 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CategoriesSection({ categories }: { categories: CategoryTile[] }) {
  return (
    <section className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Featured Categories
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Explore curated collections across eight departments
          </p>
        </div>
        <Link
          href="/products"
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          View all <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/products?category=${cat.slug}`}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-2 text-center shadow-xs transition-all hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-muted">
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                sizes="(max-width: 640px) 45vw, 150px"
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </div>
            <p className="mt-2.5 text-sm font-semibold">{cat.name}</p>
            <p className="text-xs text-muted-foreground">{cat._count.products} items</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function DealsSection({ products }: { products: ProductCardData[] }) {
  const [secondsLeft, setSecondsLeft] = React.useState(14 * 3600 + 27 * 60 + 45);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 24 * 3600));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <section className="rounded-3xl border border-indigo-200/60 bg-gradient-to-br from-indigo-50/80 via-card to-violet-50/80 p-6 sm:p-8 dark:border-indigo-900/40 dark:from-indigo-950/20 dark:via-card dark:to-violet-950/20">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Deals of the Day</h2>
            <p className="text-sm text-muted-foreground">
              Limited-time markdowns on bestselling flagship picks
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-2 shadow-xs">
          <Clock className="h-4 w-4 text-rose-500" />
          <span className="text-xs font-medium text-muted-foreground">Ends in</span>
          <span className="font-mono text-sm font-bold text-foreground">
            {hrs}:{mins}:{secs}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

export function ProductShowcaseSection({
  title,
  subtitle,
  href,
  icon,
  products,
}: {
  title: string;
  subtitle: string;
  href: string;
  icon?: "trending" | "new" | "rating";
  products: ProductCardData[];
}) {
  return (
    <section className="space-y-6">
      <div className="flex items-end justify-between">
        <div className="flex items-center gap-2.5">
          {icon === "trending" && <TrendingUp className="h-6 w-6 text-primary" />}
          {icon === "new" && <Sparkles className="h-6 w-6 text-emerald-500" />}
          {icon === "rating" && <Star className="h-6 w-6 fill-amber-400 text-amber-400" />}
          <div>
            <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>
        </div>
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          See all <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

export function TestimonialsSection() {
  return (
    <section className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Loved by Thousands of Shoppers
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Real stories from verified Shopora customers across India
        </p>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {TESTIMONIALS.map((item) => (
          <div
            key={item.name}
            className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs"
          >
            <div>
              <Quote className="mb-3 h-7 w-7 text-primary/30" />
              <p className="text-sm leading-relaxed text-foreground/90">
                &ldquo;{item.quote}&rdquo;
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <div>
                <p className="text-sm font-semibold">{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.role}</p>
              </div>
              <div className="flex gap-0.5">
                {Array.from({ length: item.rating }).map((_, idx) => (
                  <Star key={idx} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function NewsletterSection() {
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Please enter a valid email");
        return;
      }
      toast.success("Subscribed! Use WELCOME10 for 10% off your first order.");
      setEmail("");
    } catch {
      toast.error("Unable to subscribe right now");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-700 p-8 text-white shadow-xl sm:p-12">
      <div className="relative z-10 mx-auto max-w-2xl text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md">
          <Mail className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-bold sm:text-3xl">
          Get 10% Off & Early Access to Drops
        </h2>
        <p className="text-sm text-white/85 sm:text-base">
          Join our weekly dispatch for curated launches, flash markdowns, and exclusive subscriber codes.
        </p>
        <form
          onSubmit={handleSubscribe}
          className="mx-auto mt-4 flex max-w-md flex-col gap-3 sm:flex-row"
        >
          <Input
            type="email"
            required
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border-white/20 bg-white/10 text-white placeholder:text-white/70 focus-visible:ring-white"
          />
          <Button
            type="submit"
            disabled={loading}
            className="bg-white text-indigo-700 hover:bg-white/90 shrink-0"
          >
            {loading ? "Joining..." : "Subscribe"}
          </Button>
        </form>
      </div>
    </section>
  );
}
