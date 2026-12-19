import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-guards";

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  currentPassword: z.string().min(6).optional(),
  newPassword: z.string().min(6).max(100).optional(),
});

export async function GET() {
  try {
    const sessionUser = await requireAuth();
    const user = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        createdAt: true,
      },
    });
    if (!user) return apiError("User not found", 404);
    return apiSuccess(user);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const sessionUser = await requireAuth();
    const body = await request.json();
    const parsed = updateProfileSchema.parse(body);

    const dbUser = await prisma.user.findUnique({
      where: { id: sessionUser.id },
    });
    if (!dbUser) return apiError("User not found", 404);

    let nextPasswordHash: string | undefined;
    if (parsed.newPassword) {
      if (dbUser.passwordHash) {
        if (!parsed.currentPassword) {
          return apiError("Current password is required to set a new password", 400);
        }
        const matches = await bcrypt.compare(
          parsed.currentPassword,
          dbUser.passwordHash
        );
        if (!matches) {
          return apiError("Current password is incorrect", 400);
        }
      }
      nextPasswordHash = await bcrypt.hash(parsed.newPassword, 10);
    }

    const updated = await prisma.user.update({
      where: { id: dbUser.id },
      data: {
        ...(parsed.name !== undefined ? { name: parsed.name } : {}),
        ...(nextPasswordHash ? { passwordHash: nextPasswordHash } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

