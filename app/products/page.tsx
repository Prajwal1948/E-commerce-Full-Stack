import * as React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CatalogClient } from "@/components/products/catalog-client";

export const metadata: Metadata = {
  title: "Shop All Products",
  description:
    "Browse curated electronics, fashion, home living, beauty, sports, books, toys, and gourmet grocery on Shopora.",
};

export default async function ProductsPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <React.Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-12 text-center text-muted-foreground">
              Loading catalog...
            </div>
          }
        >
          <CatalogClient categories={categories} />
        </React.Suspense>
      </main>
      <Footer />
    </div>
  );
}

