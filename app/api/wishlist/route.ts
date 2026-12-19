import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-guards";

const wishlistSchema = z.object({
  productId: z.string().min(1),
});

export async function GET() {
  try {
    const user = await requireAuth();
    const items = await prisma.wishlist.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        product: {
          include: {
            category: { select: { id: true, name: true, slug: true } },
            images: { orderBy: { sortOrder: "asc" }, take: 2 },
          },
        },
      },
    });
    return apiSuccess(items);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const { productId } = wishlistSchema.parse(body);

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return apiError("Product not found", 404);
    }

    const existing = await prisma.wishlist.findUnique({
      where: { userId_productId: { userId: user.id, productId } },
    });

    if (existing) {
      await prisma.wishlist.delete({ where: { id: existing.id } });
      return apiSuccess({ saved: false, productId });
    }

    await prisma.wishlist.create({
      data: { userId: user.id, productId },
    });

    return apiSuccess({ saved: true, productId }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await requireAuth();
    const productId = request.nextUrl.searchParams.get("productId");
    if (!productId) {
      return apiError("productId is required", 400);
    }

    await prisma.wishlist.deleteMany({
      where: { userId: user.id, productId },
    });

    return apiSuccess({ removed: true, productId });
  } catch (err) {
    return handleApiError(err);
  }
}

