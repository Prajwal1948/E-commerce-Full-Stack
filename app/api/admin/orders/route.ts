import { NextRequest } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guards";
import { ORDER_STATUSES } from "@/lib/constants";

const updateOrderSchema = z.object({
  id: z.string().min(1),
  status: z.enum(ORDER_STATUSES),
  trackingNumber: z.string().trim().max(80).optional().nullable(),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const sp = request.nextUrl.searchParams;
    const q = sp.get("q")?.trim() ?? "";
    const status = sp.get("status")?.trim() ?? "";
    const sort = sp.get("sort") ?? "newest";
    const page = Math.max(1, Number(sp.get("page") ?? 1) || 1);
    const limit = Math.min(50, Math.max(1, Number(sp.get("limit") ?? 10) || 10));

    const where: Prisma.OrderWhereInput = {};
    if (status) where.status = status;
    if (q) {
      where.OR = [
        { orderNumber: { contains: q } },
        { user: { name: { contains: q } } },
        { user: { email: { contains: q } } },
      ];
    }

    const orderBy: Prisma.OrderOrderByWithRelationInput =
      sort === "total_desc"
        ? { total: "desc" }
        : sort === "total_asc"
          ? { total: "asc" }
          : sort === "oldest"
            ? { createdAt: "asc" }
            : { createdAt: "desc" };

    const [total, orders] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { id: true, name: true, email: true } },
          items: { select: { id: true, quantity: true } },
        },
      }),
    ]);

    return apiSuccess(orders, 200, {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = updateOrderSchema.parse(body);

    const existing = await prisma.order.findUnique({ where: { id: parsed.id } });
    if (!existing) return apiError("Order not found", 404);

    const updated = await prisma.order.update({
      where: { id: parsed.id },
      data: {
        status: parsed.status,
        ...(parsed.status === "PAID" ? { paymentStatus: "PAID" } : {}),
        ...(parsed.status === "REFUNDED" ? { paymentStatus: "REFUNDED" } : {}),
        ...(parsed.trackingNumber !== undefined
          ? { trackingNumber: parsed.trackingNumber || null }
          : {}),
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

