"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { SlidersHorizontal, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProductCard, type ProductCardData } from "@/components/products/product-card";
import { formatMoney } from "@/lib/currency";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

const MAX_PRICE_PAISE = 10000000; // ₹1,00,000

export function CatalogClient({ categories }: { categories: CategoryOption[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";
  const sort = searchParams.get("sort") ?? "popularity";
  const page = Number(searchParams.get("page") ?? "1") || 1;
  const rating = searchParams.get("rating") ?? "";
  const inStock = searchParams.get("inStock") === "true";
  const selectedBrands = React.useMemo(
    () => (searchParams.get("brand") ?? "").split(",").filter(Boolean),
    [searchParams]
  );
  const minPrice = Number(searchParams.get("minPrice") ?? "0") || 0;
  const maxPrice = Number(searchParams.get("maxPrice") ?? String(MAX_PRICE_PAISE)) || MAX_PRICE_PAISE;

  const [priceRange, setPriceRange] = React.useState<[number, number]>([
    minPrice,
    maxPrice,
  ]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);

  React.useEffect(() => {
    setPriceRange([minPrice, maxPrice]);
  }, [minPrice, maxPrice]);

  const updateParams = React.useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, val]) => {
        if (val === null || val === "") {
          params.delete(key);
        } else {
          params.set(key, val);
        }
      });
      if (!("page" in updates)) {
        params.set("page", "1");
      }
      router.push(`/products?${params.toString()}`);
    },
    [router, searchParams]
  );

  const apiQueryString = React.useMemo(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (!params.get("limit")) params.set("limit", "12");
    return params.toString();
  }, [searchParams]);

  const { data, isLoading } = useQuery({
    queryKey: ["products", apiQueryString],
    queryFn: async () => {
      const res = await fetch(`/api/products?${apiQueryString}`);
      if (!res.ok) throw new Error("Failed to load products");
      return res.json() as Promise<{
        data: ProductCardData[];
        meta: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
          brands: string[];
        };
      }>;
    },
  });

  const products = data?.data ?? [];
  const meta = data?.meta;
  const brands = meta?.brands ?? [];

  function toggleBrand(brandName: string) {
    const set = new Set(selectedBrands);
    if (set.has(brandName)) set.delete(brandName);
    else set.add(brandName);
    updateParams({ brand: Array.from(set).join(",") || null });
  }

  function clearFilters() {
    router.push("/products");
  }

  const filterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Filters</h2>
        <button
          type="button"
          onClick={clearFilters}
          className="text-xs font-medium text-primary hover:underline cursor-pointer"
        >
          Reset all
        </button>
      </div>

      {/* Categories */}
      <div className="space-y-2.5">
        <Label className="text-xs uppercase tracking-wider text-muted-foreground">
          Category
        </Label>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => updateParams({ category: null })}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
              !category
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParams({ category: cat.slug })}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                category === cat.slug
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range Slider */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
            Price Range
          </Label>
          <span className="text-xs font-medium">
            {formatMoney(priceRange[0])} – {formatMoney(priceRange[1])}
          </span>
        </div>
        <Slider
          min={0}
          max={MAX_PRICE_PAISE}
          step={50000}
          value={priceRange}
          onValueChange={(vals) => setPriceRange([vals[0], vals[1]])}
          onValueCommit={(vals) =>
            updateParams({
              minPrice: vals[0] > 0 ? String(vals[0]) : null,
              maxPrice: vals[1] < MAX_PRICE_PAISE ? String(vals[1]) : null,
            })
          }
        />
      </div>

      {/* Minimum Rating */}
      <div className="space-y-2.5">
        <Label className="text-xs uppercase tracking-wider text-muted-foreground">
          Minimum Rating
        </Label>
        <div className="space-y-1.5">
          {[
            { label: "All ratings", value: "" },
            { label: "4★ & above", value: "4" },
            { label: "3★ & above", value: "3" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => updateParams({ rating: opt.value || null })}
              className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                rating === opt.value
                  ? "bg-primary/10 text-primary"
                  : "hover:bg-secondary"
              }`}
            >
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* In Stock Only */}
      <div className="flex items-center justify-between rounded-xl border border-border p-3">
        <Label htmlFor="instock-toggle" className="text-sm font-medium cursor-pointer">
          In Stock Only
        </Label>
        <Switch
          id="instock-toggle"
          checked={inStock}
          onCheckedChange={(checked) =>
            updateParams({ inStock: checked ? "true" : null })
          }
        />
      </div>

      {/* Brands */}
      {brands.length > 0 && (
        <div className="space-y-2.5">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
            Brands
          </Label>
          <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
            {brands.map((b) => (
              <label
                key={b}
                className="flex items-center gap-2.5 text-sm cursor-pointer"
              >
                <Checkbox
                  checked={selectedBrands.includes(b)}
                  onCheckedChange={() => toggleBrand(b)}
                />
                <span>{b}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Controls */}
      <div className="mb-6 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {category
              ? categories.find((c) => c.slug === category)?.name ?? "Products"
              : q
                ? `Search: "${q}"`
                : "All Products"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {meta ? `Showing ${products.length} of ${meta.total} products` : "Loading catalog..."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Input
            type="search"
            placeholder="Filter by keyword..."
            defaultValue={q}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                updateParams({ q: (e.target as HTMLInputElement).value.trim() || null });
              }
            }}
            className="w-48 sm:w-56"
          />

          <Select
            value={sort}
            onValueChange={(value) => updateParams({ sort: value })}
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="popularity">Most Popular</SelectItem>
              <SelectItem value="newest">Newest Arrivals</SelectItem>
              <SelectItem value="price_asc">Price: Low to High</SelectItem>
              <SelectItem value="price_desc">Price: High to Low</SelectItem>
              <SelectItem value="rating">Highest Rated</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            className="lg:hidden gap-2"
            onClick={() => setMobileFiltersOpen((p) => !p)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </Button>
        </div>
      </div>

      {/* Mobile Filters Panel */}
      {mobileFiltersOpen && (
        <div className="mb-6 rounded-2xl border border-border bg-card p-5 lg:hidden">
          <div className="mb-4 flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMobileFiltersOpen(false)}
            >
              <X className="h-4 w-4 mr-1" /> Close
            </Button>
          </div>
          {filterPanel}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border border-border bg-card p-5 shadow-xs">
            {filterPanel}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9 space-y-8">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-border bg-card p-4 space-y-3"
                >
                  <Skeleton className="aspect-[4/3] w-full" />
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-5 w-4/5" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card p-12 text-center">
              <p className="text-lg font-semibold">No products match your filters</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try broadening your price range or clearing active category/brand filters.
              </p>
              <Button variant="outline" className="mt-5" onClick={clearFilters}>
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => updateParams({ page: String(page - 1) })}
              >
                Previous
              </Button>
              {Array.from({ length: meta.totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                return (
                  <Button
                    key={pageNum}
                    variant={pageNum === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateParams({ page: String(pageNum) })}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              <Button
                variant="outline"
                size="sm"
                disabled={page >= meta.totalPages}
                onClick={() => updateParams({ page: String(page + 1) })}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

