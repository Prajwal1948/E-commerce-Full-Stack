import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guards";

const couponSchema = z.object({
  code: z.string().trim().min(3).max(32),
  description: z.string().trim().min(3).max(200),
  discountType: z.enum(["PERCENT", "FIXED"]).default("PERCENT"),
  discountValue: z.number().int().positive(),
  minOrderAmount: z.number().int().min(0).default(0),
  maxDiscount: z.number().int().positive().nullable().optional(),
  usageLimit: z.number().int().positive().nullable().optional(),
  isActive: z.boolean().default(true),
  expiresAt: z.string().nullable().optional(),
});

export async function GET() {
  try {
    await requireAdmin();
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });
    return apiSuccess(coupons);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = couponSchema.parse(body);

    const code = parsed.code.toUpperCase();
    const existing = await prisma.coupon.findUnique({ where: { code } });
    if (existing) {
      return apiError("A coupon with this code already exists", 409);
    }

    const created = await prisma.coupon.create({
      data: {
        code,
        description: parsed.description,
        discountType: parsed.discountType,
        discountValue: parsed.discountValue,
        minOrderAmount: parsed.minOrderAmount,
        maxDiscount: parsed.maxDiscount ?? null,
        usageLimit: parsed.usageLimit ?? null,
        isActive: parsed.isActive,
        expiresAt: parsed.expiresAt ? new Date(parsed.expiresAt) : null,
      },
    });

    return apiSuccess(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const { id, isActive } = z
      .object({ id: z.string().min(1), isActive: z.boolean() })
      .parse(body);

    const updated = await prisma.coupon.update({
      where: { id },
      data: { isActive },
    });
    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdmin();
    const id = request.nextUrl.searchParams.get("id");
    if (!id) return apiError("Coupon id required", 400);

    await prisma.coupon.delete({ where: { id } });
    return apiSuccess({ deleted: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}

