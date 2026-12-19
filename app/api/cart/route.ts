import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-guards";

const addCartSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().nullable().optional(),
  quantity: z.number().int().min(1).max(20).default(1),
});

const patchCartSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().min(1).max(20).optional(),
  savedForLater: z.boolean().optional(),
});

async function getOrCreateCartWithItems(userId: string) {
  let cart = await prisma.cart.findUnique({
    where: { userId },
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

  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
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
  }

  return cart;
}

export async function GET() {
  try {
    const user = await requireAuth();
    const cart = await getOrCreateCartWithItems(user.id);
    return apiSuccess(cart);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = addCartSchema.parse(body);

    const product = await prisma.product.findUnique({
      where: { id: parsed.productId },
      include: { variants: true },
    });
    if (!product || !product.isPublished) {
      return apiError("Product is not available", 404);
    }

    let variant = null;
    if (parsed.variantId) {
      variant = product.variants.find((v) => v.id === parsed.variantId) ?? null;
      if (!variant) {
        return apiError("Selected product variant was not found", 400);
      }
    }

    const availableStock = variant ? Math.min(product.stock, variant.stock) : product.stock;
    if (availableStock <= 0) {
      return apiError("This item is currently out of stock", 400);
    }

    const cart = await getOrCreateCartWithItems(user.id);

    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId: product.id,
        variantId: variant?.id ?? null,
      },
    });

    const targetQty = (existingItem && !existingItem.savedForLater ? existingItem.quantity : 0) + parsed.quantity;
    if (targetQty > availableStock) {
      return apiError(
        `Only ${availableStock} unit(s) available in stock for ${product.name}`,
        400
      );
    }

    if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: {
          quantity: targetQty,
          savedForLater: false,
        },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: product.id,
          variantId: variant?.id ?? null,
          quantity: parsed.quantity,
          savedForLater: false,
        },
      });
    }

    const updatedCart = await getOrCreateCartWithItems(user.id);
    return apiSuccess(updatedCart, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = patchCartSchema.parse(body);

    const cart = await getOrCreateCartWithItems(user.id);
    const item = cart.items.find((i) => i.id === parsed.itemId);
    if (!item) {
      return apiError("Cart item not found", 404);
    }

    if (parsed.quantity !== undefined) {
      const availableStock = item.variant
        ? Math.min(item.product.stock, item.variant.stock)
        : item.product.stock;

      if (parsed.quantity > availableStock) {
        return apiError(
          `Only ${availableStock} unit(s) available in stock`,
          400
        );
      }
    }

    await prisma.cartItem.update({
      where: { id: item.id },
      data: {
        ...(parsed.quantity !== undefined ? { quantity: parsed.quantity } : {}),
        ...(parsed.savedForLater !== undefined
          ? { savedForLater: parsed.savedForLater }
          : {}),
      },
    });

    const updatedCart = await getOrCreateCartWithItems(user.id);
    return apiSuccess(updatedCart);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await requireAuth();
    const itemId = request.nextUrl.searchParams.get("itemId");

    const cart = await getOrCreateCartWithItems(user.id);

    if (itemId) {
      const item = cart.items.find((i) => i.id === itemId);
      if (!item) return apiError("Cart item not found", 404);
      await prisma.cartItem.delete({ where: { id: itemId } });
    } else {
      await prisma.cartItem.deleteMany({
        where: { cartId: cart.id, savedForLater: false },
      });
    }

    const updatedCart = await getOrCreateCartWithItems(user.id);
    return apiSuccess(updatedCart);
  } catch (err) {
    return handleApiError(err);
  }
}

