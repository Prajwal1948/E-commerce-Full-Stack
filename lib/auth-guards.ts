import { auth } from "@/auth";
import { ApiError } from "@/lib/api-response";
import { ROLES } from "@/lib/constants";

export async function getSessionUser() {
  const session = await auth();
  return session?.user ?? null;
}

export async function requireAuth() {
  const user = await getSessionUser();
  if (!user || !user.id) {
    throw new ApiError("Authentication required", 401);
  }
  return user;
}

export async function requireAdmin() {
  const user = await requireAuth();
  if (user.role !== ROLES.ADMIN) {
    throw new ApiError("Forbidden: Admin access required", 403);
  }
  return user;
}

