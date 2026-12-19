import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-guards";

const addressSchema = z.object({
  label: z.string().trim().min(1).max(30).default("Home"),
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(7).max(20),
  line1: z.string().trim().min(4).max(160),
  line2: z.string().trim().max(160).optional().nullable(),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(4).max(15),
  country: z.string().trim().min(2).max(60).default("India"),
  isDefault: z.boolean().default(false),
});

export async function GET() {
  try {
    const user = await requireAuth();
    const addresses = await prisma.address.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });
    return apiSuccess(addresses);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = addressSchema.parse(body);

    const address = await prisma.$transaction(async (tx) => {
      if (parsed.isDefault) {
        await tx.address.updateMany({
          where: { userId: user.id },
          data: { isDefault: false },
        });
      }

      return tx.address.create({
        data: {
          ...parsed,
          line2: parsed.line2 ?? null,
          userId: user.id,
        },
      });
    });

    return apiSuccess(address, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const { id, ...rest } = z
      .object({ id: z.string().min(1) })
      .merge(addressSchema.partial())
      .parse(body);

    const existing = await prisma.address.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) return apiError("Address not found", 404);

    const updated = await prisma.$transaction(async (tx) => {
      if (rest.isDefault) {
        await tx.address.updateMany({
          where: { userId: user.id },
          data: { isDefault: false },
        });
      }
      return tx.address.update({
        where: { id },
        data: rest,
      });
    });

    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await requireAuth();
    const id = request.nextUrl.searchParams.get("id");
    if (!id) return apiError("Address id required", 400);

    const existing = await prisma.address.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) return apiError("Address not found", 404);

    await prisma.address.delete({ where: { id } });
    return apiSuccess({ deleted: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}

