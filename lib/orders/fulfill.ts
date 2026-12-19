import { prisma } from "@/lib/prisma";
import { sendOrderConfirmationEmail } from "@/lib/email";

export async function markOrderPaidAndFulfill(params: {
  orderId?: string;
  sessionId?: string;
  paymentIntentId?: string;
}) {
  const order = await prisma.order.findFirst({
    where: params.orderId
      ? { id: params.orderId }
      : { payment: { providerSessionId: params.sessionId } },
    include: {
      items: true,
      payment: true,
      user: { select: { id: true, email: true, name: true } },
    },
  });

  if (!order) return null;
  // Idempotent guard: already paid
  if (order.paymentStatus === "PAID") return order;

  const updated = await prisma.$transaction(async (tx) => {
    const updOrder = await tx.order.update({
      where: { id: order.id },
      data: {
        status: "PAID",
        paymentStatus: "PAID",
      },
    });

    if (order.payment) {
      await tx.payment.update({
        where: { id: order.payment.id },
        data: {
          status: "PAID",
          providerPaymentId:
            params.paymentIntentId ?? order.payment.providerPaymentId ?? `pi_${order.id}`,
        },
      });
    }

    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: { decrement: item.quantity },
          salesCount: { increment: item.quantity },
        },
      });

      if (item.variantId) {
        await tx.productVariant.updateMany({
          where: { id: item.variantId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
      }
    }

    if (order.couponCode) {
      await tx.coupon.updateMany({
        where: { code: order.couponCode },
        data: { usedCount: { increment: 1 } },
      });
    }

    const userCart = await tx.cart.findUnique({ where: { userId: order.userId } });
    if (userCart) {
      await tx.cartItem.deleteMany({
        where: { cartId: userCart.id, savedForLater: false },
      });
    }

    return updOrder;
  });

  await sendOrderConfirmationEmail({
    to: order.user.email,
    customerName: order.user.name ?? "Customer",
    orderNumber: order.orderNumber,
    totalMinor: order.total,
    itemCount: order.items.reduce((s, i) => s + i.quantity, 0),
  });

  return updated;
}

