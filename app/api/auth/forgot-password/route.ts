import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const forgotSchema = z.object({
  email: z.string().trim().email("Valid email required"),
});

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`forgot:${ip}`, 5, 60_000);
    if (!rate.allowed) {
      return apiError("Too many reset requests. Please wait a minute.", 429);
    }

    const body = await request.json();
    const { email } = forgotSchema.parse(body);
    const normalizedEmail = email.toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      // Prevent email enumeration
      return apiSuccess({
        message: "If an account exists for that email, a reset link has been generated.",
      });
    }

    const token = crypto.randomBytes(24).toString("hex");
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: token,
        resetTokenExp: expires,
      },
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const resetUrl = `${appUrl}/reset-password?token=${token}`;
    console.info(`[Shopora Password Reset] For ${normalizedEmail}: ${resetUrl}`);

    return apiSuccess({
      message: "If an account exists for that email, a reset link has been generated.",
      ...(process.env.NODE_ENV !== "production" ? { mockResetToken: token, resetUrl } : {}),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

