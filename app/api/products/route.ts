import { NextRequest } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guards";

const createProductSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(180).optional(),
  description: z.string().trim().min(10),
  specs: z.record(z.string(), z.string()).optional(),
  brand: z.string().trim().min(1).max(80),
  price: z.number().int().positive(),
  compareAtPrice: z.number().int().positive().nullable().optional(),
  currency: z.enum(["INR", "USD"]).default("INR"),
  stock: z.number().int().min(0),
  categoryId: z.string().min(1),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  isDealOfDay: z.boolean().default(false),
  images: z
    .array(
      z.object({
        url: z.string().url(),
        alt: z.string().optional(),
      })
    )
    .min(1),
  variants: z
    .array(
      z.object({
        name: z.string().min(1),
        sku: z.string().min(1),
        color: z.string().optional(),
        size: z.string().optional(),
        priceDelta: z.number().int().default(0),
        stock: z.number().int().min(0).default(0),
      })
    )
    .optional(),
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const q = sp.get("q")?.trim() ?? "";
    const category = sp.get("category")?.trim() ?? "";
    const brandParam = sp.get("brand")?.trim() ?? "";
    const minPrice = sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined;
    const maxPrice = sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined;
    const rating = sp.get("rating") ? Number(sp.get("rating")) : undefined;
    const inStock = sp.get("inStock") === "true";
    const featured = sp.get("featured") === "true";
    const trending = sp.get("trending") === "true";
    const deal = sp.get("deal") === "true";
    const includeUnpublished = sp.get("includeUnpublished") === "true";
    const sort = sp.get("sort") ?? "popularity";
    const page = Math.max(1, Number(sp.get("page") ?? 1) || 1);
    const limit = Math.min(50, Math.max(1, Number(sp.get("limit") ?? 12) || 12));

    const where: Prisma.ProductWhereInput = {};

    if (!includeUnpublished) {
      where.isPublished = true;
    }

    if (q) {
      where.OR = [
        { name: { contains: q } },
        { brand: { contains: q } },
        { description: { contains: q } },
      ];
    }

    if (category) {
      where.category = {
        OR: [{ slug: category }, { id: category }],
      };
    }

    if (brandParam) {
      const brands = brandParam.split(",").map((b) => b.trim()).filter(Boolean);
      if (brands.length > 0) {
        where.brand = { in: brands };
      }
    }

    if (minPrice !== undefined && !Number.isNaN(minPrice)) {
      where.price = { ...(where.price as object), gte: minPrice };
    }
    if (maxPrice !== undefined && !Number.isNaN(maxPrice)) {
      where.price = { ...(where.price as object), lte: maxPrice };
    }
    if (rating !== undefined && !Number.isNaN(rating) && rating > 0) {
      where.ratingAvg = { gte: rating };
    }
    if (inStock) {
      where.stock = { gt: 0 };
    }
    if (featured) where.isFeatured = true;
    if (trending) where.isTrending = true;
    if (deal) where.isDealOfDay = true;

    let orderBy: Prisma.ProductOrderByWithRelationInput = { salesCount: "desc" };
    switch (sort) {
      case "price_asc":
        orderBy = { price: "asc" };
        break;
      case "price_desc":
        orderBy = { price: "desc" };
        break;
      case "newest":
        orderBy = { createdAt: "desc" };
        break;
      case "rating":
        orderBy = { ratingAvg: "desc" };
        break;
      case "popularity":
      default:
        orderBy = { salesCount: "desc" };
        break;
    }

    const [total, products, brandRows] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { sortOrder: "asc" } },
          variants: true,
        },
      }),
      prisma.product.findMany({
        where: { isPublished: true },
        select: { brand: true },
        distinct: ["brand"],
        orderBy: { brand: "asc" },
      }),
    ]);

    return apiSuccess(products, 200, {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      brands: brandRows.map((b) => b.brand),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = createProductSchema.parse(body);

    const baseSlug = slugify(parsed.slug ?? parsed.name);
    const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const product = await prisma.product.create({
      data: {
        name: parsed.name,
        slug,
        description: parsed.description,
        specs: JSON.stringify(parsed.specs ?? {}),
        brand: parsed.brand,
        price: parsed.price,
        compareAtPrice: parsed.compareAtPrice ?? null,
        currency: parsed.currency,
        stock: parsed.stock,
        categoryId: parsed.categoryId,
        isPublished: parsed.isPublished,
        isFeatured: parsed.isFeatured,
        isTrending: parsed.isTrending,
        isDealOfDay: parsed.isDealOfDay,
        dealEndsAt: parsed.isDealOfDay
          ? new Date(Date.now() + 48 * 60 * 60 * 1000)
          : null,
        images: {
          create: parsed.images.map((img, idx) => ({
            url: img.url,
            alt: img.alt ?? `${parsed.name} image ${idx + 1}`,
            sortOrder: idx,
          })),
        },
        ...(parsed.variants && parsed.variants.length > 0
          ? {
              variants: {
                create: parsed.variants,
              },
            }
          : {}),
      },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: true,
      },
    });

    return apiSuccess(product, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

