import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-guards";

const patchOrderSchema = z.object({
  action: z.literal("CANCEL"),
});

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;

    const order = await prisma.order.findFirst({
      where:
        user.role === "ADMIN"
          ? { OR: [{ id }, { orderNumber: id }] }
          : { userId: user.id, OR: [{ id }, { orderNumber: id }] },
      include: {
        items: true,
        payment: true,
        user: { select: { name: true, email: true } },
      },
    });

    if (!order) {
      return apiError("Order not found", 404);
    }

    return apiSuccess(order);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    const body = await request.json();
    patchOrderSchema.parse(body);

    const order = await prisma.order.findFirst({
      where: { id, userId: user.id },
      include: { items: true, payment: true },
    });

    if (!order) {
      return apiError("Order not found", 404);
    }

    if (order.status !== "PENDING" && order.status !== "PAID") {
      return apiError(
        `Cannot cancel an order that is already ${order.status.toLowerCase()}`,
        400
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const cancelled = await tx.order.update({
        where: { id: order.id },
        data: {
          status: "CANCELLED",
          paymentStatus: order.paymentStatus === "PAID" ? "REFUNDED" : "FAILED",
        },
        include: { items: true, payment: true },
      });

      if (order.payment) {
        await tx.payment.update({
          where: { id: order.payment.id },
          data: {
            status: order.paymentStatus === "PAID" ? "REFUNDED" : "FAILED",
          },
        });
      }

      // Restore stock if stock was already decremented (PAID or COD)
      if (order.paymentStatus === "PAID" || order.paymentMethod === "COD") {
        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: { increment: item.quantity },
              salesCount: { decrement: item.quantity },
            },
          });
          if (item.variantId) {
            await tx.productVariant.updateMany({
              where: { id: item.variantId },
              data: { stock: { increment: item.quantity } },
            });
          }
        }
      }

      return cancelled;
    });

    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

