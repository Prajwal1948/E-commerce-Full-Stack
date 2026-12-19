import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import {
  CategoriesSection,
  DealsSection,
  HeroCarousel,
  NewsletterSection,
  ProductShowcaseSection,
  TestimonialsSection,
} from "@/components/home/landing-sections";

export const revalidate = 60;

export default async function HomePage() {
  const [categories, deals, trending, newArrivals, topRated] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { products: { where: { isPublished: true } } },
        },
      },
    }),
    prisma.product.findMany({
      where: { isPublished: true, isDealOfDay: true },
      take: 4,
      orderBy: { salesCount: "desc" },
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 2 },
        category: { select: { name: true, slug: true } },
      },
    }),
    prisma.product.findMany({
      where: { isPublished: true, isTrending: true },
      take: 4,
      orderBy: { salesCount: "desc" },
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 2 },
        category: { select: { name: true, slug: true } },
      },
    }),
    prisma.product.findMany({
      where: { isPublished: true },
      take: 4,
      orderBy: { createdAt: "desc" },
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 2 },
        category: { select: { name: true, slug: true } },
      },
    }),
    prisma.product.findMany({
      where: { isPublished: true },
      take: 4,
      orderBy: [{ ratingAvg: "desc" }, { reviewCount: "desc" }],
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 2 },
        category: { select: { name: true, slug: true } },
      },
    }),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-14 px-4 py-8 sm:px-6 lg:px-8">
        <HeroCarousel />
        <CategoriesSection categories={categories} />
        {deals.length > 0 && <DealsSection products={deals} />}
        <ProductShowcaseSection
          title="Trending Now"
          subtitle="Most-loved essentials flying off our shelves this week"
          href="/products?sort=popularity"
          icon="trending"
          products={trending}
        />
        <ProductShowcaseSection
          title="New Arrivals"
          subtitle="Freshly curated releases across tech, apparel, and home"
          href="/products?sort=newest"
          icon="new"
          products={newArrivals}
        />
        <ProductShowcaseSection
          title="Top-Rated Picks"
          subtitle="Highest customer satisfaction backed by verified buyers"
          href="/products?sort=rating"
          icon="rating"
          products={topRated}
        />
        <TestimonialsSection />
        <NewsletterSection />
      </main>
      <Footer />
    </div>
  );
}
