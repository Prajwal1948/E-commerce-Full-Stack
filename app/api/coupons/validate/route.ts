import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { calculateCouponDiscount, validateCouponEligibility } from "@/lib/pricing";

const validateSchema = z.object({
  code: z.string().trim().min(1),
  subtotal: z.number().int().min(0),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, subtotal } = validateSchema.parse(body);

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon) {
      return apiError("Coupon code not found", 404);
    }

    const eligibility = validateCouponEligibility(coupon, subtotal);
    if (!eligibility.valid) {
      return apiError(eligibility.reason, 400);
    }

    const discount = calculateCouponDiscount(coupon, subtotal);

    return apiSuccess({
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discount,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

