import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-guards";
import { calculateOrderTotals, validateCouponEligibility } from "@/lib/pricing";
import { getActiveCurrency } from "@/lib/currency";
import { getPaymentProvider } from "@/lib/payments";
import { sendOrderConfirmationEmail } from "@/lib/email";

const checkoutSchema = z.object({
  addressId: z.string().min(1),
  shippingMethod: z.enum(["STANDARD", "EXPRESS"]).default("STANDARD"),
  paymentMethod: z.enum(["STRIPE", "COD"]).default("STRIPE"),
  couponCode: z.string().trim().optional().nullable(),
  notes: z.string().trim().max(500).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = checkoutSchema.parse(body);

    const address = await prisma.address.findFirst({
      where: { id: parsed.addressId, userId: user.id },
    });
    if (!address) {
      return apiError("Selected shipping address not found", 404);
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: user.id },
      include: {
        items: {
          where: { savedForLater: false },
          include: {
            product: {
              include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
            },
            variant: true,
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      return apiError("Your cart is empty", 400);
    }

    // Server-side stock & price verification
    const lineItemsForPricing: Array<{ unitPrice: number; quantity: number }> = [];
    const orderItemsInput: Array<{
      productId: string;
      variantId: string | null;
      productName: string;
      productSlug: string;
      productImage: string;
      variantLabel: string | null;
      unitPrice: number;
      quantity: number;
      totalPrice: number;
    }> = [];

    for (const item of cart.items) {
      if (!item.product.isPublished) {
        return apiError(`${item.product.name} is no longer available`, 400);
      }
      const availableStock = item.variant
        ? Math.min(item.product.stock, item.variant.stock)
        : item.product.stock;

      if (item.quantity > availableStock) {
        return apiError(
          `Insufficient stock for ${item.product.name} (${availableStock} available)`,
          400
        );
      }

      const unitPrice = item.product.price + (item.variant?.priceDelta ?? 0);
      const totalPrice = unitPrice * item.quantity;

      lineItemsForPricing.push({ unitPrice, quantity: item.quantity });
      orderItemsInput.push({
        productId: item.product.id,
        variantId: item.variant?.id ?? null,
        productName: item.product.name,
        productSlug: item.product.slug,
        productImage:
          item.product.images[0]?.url ??
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80",
        variantLabel: item.variant?.name ?? null,
        unitPrice,
        quantity: item.quantity,
        totalPrice,
      });
    }

    const tempSubtotal = lineItemsForPricing.reduce(
      (sum, i) => sum + i.unitPrice * i.quantity,
      0
    );

    let coupon = null;
    if (parsed.couponCode) {
      coupon = await prisma.coupon.findUnique({
        where: { code: parsed.couponCode.toUpperCase() },
      });
      if (!coupon) {
        return apiError("Invalid coupon code", 400);
      }
      const eligibility = validateCouponEligibility(coupon, tempSubtotal);
      if (!eligibility.valid) {
        return apiError(eligibility.reason, 400);
      }
    }

    const totals = calculateOrderTotals({
      items: lineItemsForPricing,
      coupon,
      shippingMethod: parsed.shippingMethod,
    });

    const currency = getActiveCurrency();
    const orderNumber = `SHP-${new Date().getFullYear()}-${Date.now()
      .toString()
      .slice(-6)}`;

    const addressSnapshot = JSON.stringify({
      fullName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
    });

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: user.id,
          status: "PENDING",
          paymentMethod: parsed.paymentMethod,
          paymentStatus: "PENDING",
          currency,
          subtotal: totals.subtotal,
          discount: totals.discount,
          tax: totals.tax,
          shippingCost: totals.shippingCost,
          total: totals.total,
          couponCode: coupon?.code ?? null,
          shippingMethod: parsed.shippingMethod,
          shippingAddress: addressSnapshot,
          notes: parsed.notes ?? null,
          items: {
            create: orderItemsInput,
          },
          payment: {
            create: {
              provider: parsed.paymentMethod,
              amount: totals.total,
              currency,
              status: "PENDING",
            },
          },
        },
        include: { items: true, payment: true },
      });

      // For COD, decrement stock & clear cart immediately
      if (parsed.paymentMethod === "COD") {
        for (const item of orderItemsInput) {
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
        if (coupon) {
          await tx.coupon.update({
            where: { id: coupon.id },
            data: { usedCount: { increment: 1 } },
          });
        }
        await tx.cartItem.deleteMany({
          where: { cartId: cart.id, savedForLater: false },
        });
      }

      return created;
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    if (parsed.paymentMethod === "COD") {
      await sendOrderConfirmationEmail({
        to: user.email ?? "",
        customerName: user.name ?? address.fullName,
        orderNumber: order.orderNumber,
        totalMinor: order.total,
        itemCount: order.items.reduce((s, i) => s + i.quantity, 0),
      });

      return apiSuccess(
        {
          orderId: order.id,
          orderNumber: order.orderNumber,
          paymentMethod: "COD",
          redirectUrl: `${appUrl}/checkout/success?orderId=${order.id}`,
        },
        201
      );
    }

    // Stripe Checkout Session
    const provider = getPaymentProvider("STRIPE");
    const session = await provider.createCheckoutSession({
      orderId: order.id,
      orderNumber: order.orderNumber,
      customerEmail: user.email ?? "customer@shopora.com",
      currency,
      lineItems: orderItemsInput.map((i) => ({
        name: i.productName,
        unitAmountMinor: i.unitPrice,
        quantity: i.quantity,
      })),
      discountMinor: totals.discount,
      taxMinor: totals.tax,
      shippingMinor: totals.shippingCost,
      totalMinor: totals.total,
      successUrl: `${appUrl}/checkout/success?orderId=${order.id}&session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${appUrl}/checkout/cancel?orderId=${order.id}`,
    });

    await prisma.payment.update({
      where: { orderId: order.id },
      data: { providerSessionId: session.sessionId },
    });

    return apiSuccess(
      {
        orderId: order.id,
        orderNumber: order.orderNumber,
        paymentMethod: "STRIPE",
        sessionId: session.sessionId,
        redirectUrl: session.redirectUrl,
      },
      201
    );
  } catch (err) {
    return handleApiError(err);
  }
}

