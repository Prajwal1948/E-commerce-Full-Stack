import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { markOrderPaidAndFulfill } from "@/lib/orders/fulfill";

const confirmSchema = z.object({
  orderId: z.string().min(1),
  sessionId: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const { orderId, sessionId } = confirmSchema.parse(body);

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId: user.id },
      include: { payment: true },
    });

    if (!order || order.payment?.providerSessionId !== sessionId) {
      return apiError("Checkout session not found", 404);
    }

    const updated = await markOrderPaidAndFulfill({
      orderId: order.id,
      sessionId,
      paymentIntentId: `pi_mock_${order.id}`,
    });

    return apiSuccess({
      paid: true,
      orderId: updated?.id,
      status: updated?.status,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

