import { NextRequest, NextResponse } from "next/server";
import { getPaymentProvider } from "@/lib/payments";
import { markOrderPaidAndFulfill } from "@/lib/orders/fulfill";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("stripe-signature");

    const provider = getPaymentProvider("STRIPE");
    const event = await provider.parseWebhookEvent(rawBody, signature);

    if (event.type === "PAYMENT_SUCCEEDED") {
      await markOrderPaidAndFulfill({
        orderId: event.orderId,
        sessionId: event.sessionId,
        paymentIntentId: event.paymentIntentId,
      });
    } else if (event.type === "PAYMENT_FAILED" && event.orderId) {
      await prisma.order.updateMany({
        where: { id: event.orderId, paymentStatus: "PENDING" },
        data: { paymentStatus: "FAILED" },
      });
    } else if (event.type === "REFUNDED" && event.paymentIntentId) {
      const payment = await prisma.payment.findFirst({
        where: { providerPaymentId: event.paymentIntentId },
      });
      if (payment) {
        await prisma.$transaction([
          prisma.payment.update({
            where: { id: payment.id },
            data: { status: "REFUNDED" },
          }),
          prisma.order.update({
            where: { id: payment.orderId },
            data: { status: "REFUNDED", paymentStatus: "REFUNDED" },
          }),
        ]);
      }
    }

    return NextResponse.json({
      data: { received: true, type: event.rawType },
      error: null,
      meta: null,
    });
  } catch (err) {
    console.error("[Stripe Webhook Error]", err);
    return NextResponse.json(
      {
        data: null,
        error: {
          message: err instanceof Error ? err.message : "Webhook verification failed",
        },
        meta: null,
      },
      { status: 400 }
    );
  }
}

