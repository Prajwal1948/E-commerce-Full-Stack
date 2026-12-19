import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guards";

const updateProductSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  description: z.string().trim().min(10).optional(),
  specs: z.record(z.string(), z.string()).optional(),
  brand: z.string().trim().min(1).max(80).optional(),
  price: z.number().int().positive().optional(),
  compareAtPrice: z.number().int().positive().nullable().optional(),
  stock: z.number().int().min(0).optional(),
  categoryId: z.string().min(1).optional(),
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isTrending: z.boolean().optional(),
  isDealOfDay: z.boolean().optional(),
  imageUrl: z.string().url().optional(),
});

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await prisma.product.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: true,
      },
    });

    if (!product) {
      return apiError("Product not found", 404);
    }

    const related = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        isPublished: true,
      },
      take: 4,
      orderBy: { salesCount: "desc" },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 2 },
      },
    });

    return apiSuccess({ ...product, relatedProducts: related });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateProductSchema.parse(body);

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return apiError("Product not found", 404);
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (parsed.imageUrl) {
        const firstImage = await tx.productImage.findFirst({
          where: { productId: id },
          orderBy: { sortOrder: "asc" },
        });
        if (firstImage) {
          await tx.productImage.update({
            where: { id: firstImage.id },
            data: { url: parsed.imageUrl },
          });
        } else {
          await tx.productImage.create({
            data: {
              productId: id,
              url: parsed.imageUrl,
              alt: parsed.name ?? existing.name,
              sortOrder: 0,
            },
          });
        }
      }

      return tx.product.update({
        where: { id },
        data: {
          ...(parsed.name !== undefined ? { name: parsed.name } : {}),
          ...(parsed.description !== undefined ? { description: parsed.description } : {}),
          ...(parsed.specs !== undefined ? { specs: JSON.stringify(parsed.specs) } : {}),
          ...(parsed.brand !== undefined ? { brand: parsed.brand } : {}),
          ...(parsed.price !== undefined ? { price: parsed.price } : {}),
          ...(parsed.compareAtPrice !== undefined
            ? { compareAtPrice: parsed.compareAtPrice }
            : {}),
          ...(parsed.stock !== undefined ? { stock: parsed.stock } : {}),
          ...(parsed.categoryId !== undefined ? { categoryId: parsed.categoryId } : {}),
          ...(parsed.isPublished !== undefined ? { isPublished: parsed.isPublished } : {}),
          ...(parsed.isFeatured !== undefined ? { isFeatured: parsed.isFeatured } : {}),
          ...(parsed.isTrending !== undefined ? { isTrending: parsed.isTrending } : {}),
          ...(parsed.isDealOfDay !== undefined ? { isDealOfDay: parsed.isDealOfDay } : {}),
        },
        include: {
          category: true,
          images: { orderBy: { sortOrder: "asc" } },
          variants: true,
        },
      });
    });

    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return apiError("Product not found", 404);
    }

    await prisma.product.delete({ where: { id } });
    return apiSuccess({ deleted: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}

