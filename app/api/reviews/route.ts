import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { getSessionUser, requireAuth } from "@/lib/auth-guards";

const createReviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2).max(120),
  comment: z.string().trim().min(5).max(1500),
});

const patchReviewSchema = z.object({
  id: z.string().min(1),
  rating: z.number().int().min(1).max(5).optional(),
  title: z.string().trim().min(2).max(120).optional(),
  comment: z.string().trim().min(5).max(1500).optional(),
});

async function recalculateProductRating(productId: string) {
  const agg = await prisma.review.aggregate({
    where: { productId },
    _avg: { rating: true },
    _count: { id: true },
  });

  await prisma.product.update({
    where: { id: productId },
    data: {
      ratingAvg: Number((agg._avg.rating ?? 0).toFixed(2)),
      reviewCount: agg._count.id,
    },
  });
}

async function hasPurchasedProduct(userId: string, productId: string) {
  const order = await prisma.order.findFirst({
    where: {
      userId,
      status: { notIn: ["CANCELLED", "REFUNDED"] },
      items: { some: { productId } },
    },
    select: { id: true },
  });
  return Boolean(order);
}

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const productId = sp.get("productId");
    if (!productId) {
      return apiError("productId is required", 400);
    }

    const page = Math.max(1, Number(sp.get("page") ?? 1) || 1);
    const limit = Math.min(20, Math.max(1, Number(sp.get("limit") ?? 5) || 5));
    const user = await getSessionUser();

    const [total, reviews, groupedRatings] = await Promise.all([
      prisma.review.count({ where: { productId } }),
      prisma.review.findMany({
        where: { productId },
        orderBy: [{ helpfulCount: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { id: true, name: true, image: true } },
          helpfulVotes: user?.id
            ? { where: { userId: user.id }, select: { id: true } }
            : false,
        },
      }),
      prisma.review.groupBy({
        by: ["rating"],
        where: { productId },
        _count: { rating: true },
      }),
    ]);

    const breakdown: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    groupedRatings.forEach((g) => {
      breakdown[g.rating] = g._count.rating;
    });

    let canReview = false;
    let existingReviewId: string | null = null;
    if (user?.id) {
      const [purchased, existing] = await Promise.all([
        hasPurchasedProduct(user.id, productId),
        prisma.review.findUnique({
          where: { productId_userId: { productId, userId: user.id } },
          select: { id: true },
        }),
      ]);
      canReview = purchased && !existing;
      existingReviewId = existing?.id ?? null;
    }

    return apiSuccess(
      {
        reviews: reviews.map((r) => ({
          ...r,
          viewerVotedHelpful: Array.isArray(r.helpfulVotes)
            ? r.helpfulVotes.length > 0
            : false,
        })),
        breakdown,
        canReview,
        existingReviewId,
      },
      200,
      {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      }
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = createReviewSchema.parse(body);

    const purchased = await hasPurchasedProduct(user.id, parsed.productId);
    if (!purchased) {
      return apiError(
        "Only customers who purchased this product can write a review.",
        403
      );
    }

    const existing = await prisma.review.findUnique({
      where: {
        productId_userId: { productId: parsed.productId, userId: user.id },
      },
    });
    if (existing) {
      return apiError("You have already reviewed this product.", 409);
    }

    const review = await prisma.review.create({
      data: {
        productId: parsed.productId,
        userId: user.id,
        rating: parsed.rating,
        title: parsed.title,
        comment: parsed.comment,
        isVerifiedPurchase: true,
      },
      include: {
        user: { select: { id: true, name: true, image: true } },
      },
    });

    await recalculateProductRating(parsed.productId);
    return apiSuccess(review, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = patchReviewSchema.parse(body);

    const existing = await prisma.review.findUnique({ where: { id: parsed.id } });
    if (!existing) return apiError("Review not found", 404);
    if (existing.userId !== user.id) {
      return apiError("You can only edit your own review", 403);
    }

    const updated = await prisma.review.update({
      where: { id: parsed.id },
      data: {
        ...(parsed.rating !== undefined ? { rating: parsed.rating } : {}),
        ...(parsed.title !== undefined ? { title: parsed.title } : {}),
        ...(parsed.comment !== undefined ? { comment: parsed.comment } : {}),
      },
      include: {
        user: { select: { id: true, name: true, image: true } },
      },
    });

    await recalculateProductRating(existing.productId);
    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await requireAuth();
    const id = request.nextUrl.searchParams.get("id");
    if (!id) return apiError("Review id is required", 400);

    const existing = await prisma.review.findUnique({ where: { id } });
    if (!existing) return apiError("Review not found", 404);
    if (existing.userId !== user.id && user.role !== "ADMIN") {
      return apiError("Forbidden", 403);
    }

    await prisma.review.delete({ where: { id } });
    await recalculateProductRating(existing.productId);
    return apiSuccess({ deleted: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}

