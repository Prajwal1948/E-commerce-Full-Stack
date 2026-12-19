import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-guards";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id: reviewId } = await context.params;

    const review = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) return apiError("Review not found", 404);

    const existingVote = await prisma.reviewHelpful.findUnique({
      where: { reviewId_userId: { reviewId, userId: user.id } },
    });

    const result = await prisma.$transaction(async (tx) => {
      if (existingVote) {
        await tx.reviewHelpful.delete({ where: { id: existingVote.id } });
        const upd = await tx.review.update({
          where: { id: reviewId },
          data: { helpfulCount: { decrement: 1 } },
        });
        return { voted: false, helpfulCount: Math.max(0, upd.helpfulCount) };
      } else {
        await tx.reviewHelpful.create({
          data: { reviewId, userId: user.id },
        });
        const upd = await tx.review.update({
          where: { id: reviewId },
          data: { helpfulCount: { increment: 1 } },
        });
        return { voted: true, helpfulCount: upd.helpfulCount };
      }
    });

    return apiSuccess(result);
  } catch (err) {
    return handleApiError(err);
  }
}

