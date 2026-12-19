import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guards";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const sp = request.nextUrl.searchParams;
    const q = sp.get("q")?.trim() ?? "";
    const page = Math.max(1, Number(sp.get("page") ?? 1) || 1);
    const limit = Math.min(50, Math.max(1, Number(sp.get("limit") ?? 10) || 10));

    const where: Prisma.UserWhereInput = { role: "CUSTOMER" };
    if (q) {
      where.OR = [
        { name: { contains: q } },
        { email: { contains: q } },
      ];
    }

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
          orders: {
            select: { total: true, status: true },
          },
        },
      }),
    ]);

    const enriched = users.map((u) => {
      const validOrders = u.orders.filter(
        (o) => o.status !== "CANCELLED" && o.status !== "REFUNDED"
      );
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        createdAt: u.createdAt,
        orderCount: u.orders.length,
        totalSpent: validOrders.reduce((s, o) => s + o.total, 0),
      };
    });

    return apiSuccess(enriched, 200, {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

