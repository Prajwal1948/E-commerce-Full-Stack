import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guards";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const sp = request.nextUrl.searchParams;
    const q = sp.get("q")?.trim() ?? "";
    const page = Math.max(1, Number(sp.get("page") ?? 1) || 1);
    const limit = Math.min(50, Math.max(1, Number(sp.get("limit") ?? 10) || 10));

    const where: Prisma.ReviewWhereInput = {};
    if (q) {
      where.OR = [
        { title: { contains: q } },
        { comment: { contains: q } },
        { product: { name: { contains: q } } },
        { user: { name: { contains: q } } },
      ];
    }

    const [total, reviews] = await Promise.all([
      prisma.review.count({ where }),
      prisma.review.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { name: true, email: true } },
          product: { select: { id: true, name: true, slug: true } },
        },
      }),
    ]);

    return apiSuccess(reviews, 200, {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdmin();
    const id = request.nextUrl.searchParams.get("id");
    if (!id) return apiError("Review id required", 400);

    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) return apiError("Review not found", 404);

    await prisma.review.delete({ where: { id } });

    const agg = await prisma.review.aggregate({
      where: { productId: review.productId },
      _avg: { rating: true },
      _count: { id: true },
    });

    await prisma.product.update({
      where: { id: review.productId },
      data: {
        ratingAvg: Number((agg._avg.rating ?? 0).toFixed(2)),
        reviewCount: agg._count.id,
      },
    });

    return apiSuccess({ deleted: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}

