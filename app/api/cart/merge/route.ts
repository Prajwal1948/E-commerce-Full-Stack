import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-guards";

const mergeSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().nullable().optional(),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .max(50),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const { items } = mergeSchema.parse(body);

    let cart = await prisma.cart.findUnique({ where: { userId: user.id } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId: user.id } });
    }

    for (const guestItem of items) {
      const product = await prisma.product.findUnique({
        where: { id: guestItem.productId },
        include: { variants: true },
      });
      if (!product || !product.isPublished || product.stock <= 0) continue;

      const variant = guestItem.variantId
        ? product.variants.find((v) => v.id === guestItem.variantId) ?? null
        : null;

      const availableStock = variant
        ? Math.min(product.stock, variant.stock)
        : product.stock;

      if (availableStock <= 0) continue;

      const existing = await prisma.cartItem.findFirst({
        where: {
          cartId: cart.id,
          productId: product.id,
          variantId: variant?.id ?? null,
        },
      });

      const mergedQty = Math.min(
        availableStock,
        (existing?.quantity ?? 0) + guestItem.quantity
      );

      if (existing) {
        await prisma.cartItem.update({
          where: { id: existing.id },
          data: { quantity: mergedQty, savedForLater: false },
        });
      } else {
        await prisma.cartItem.create({
          data: {
            cartId: cart.id,
            productId: product.id,
            variantId: variant?.id ?? null,
            quantity: mergedQty,
          },
        });
      }
    }

    const updatedCart = await prisma.cart.findUnique({
      where: { id: cart.id },
      include: {
        items: {
          orderBy: { createdAt: "desc" },
          include: {
            product: {
              include: {
                images: { orderBy: { sortOrder: "asc" }, take: 1 },
                category: { select: { name: true, slug: true } },
              },
            },
            variant: true,
          },
        },
      },
    });

    return apiSuccess(updatedCart);
  } catch (err) {
    return handleApiError(err);
  }
}

