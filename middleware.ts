import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

const PROTECTED_PATHS = ["/account", "/checkout", "/orders", "/admin"];

export default auth((req) => {
  const { nextUrl } = req;
  const pathname = nextUrl.pathname;
  const user = req.auth?.user;

  // Guard /api/admin/*
  if (pathname.startsWith("/api/admin")) {
    if (!user) {
      return NextResponse.json(
        { data: null, error: { message: "Unauthorized" }, meta: null },
        { status: 401 }
      );
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json(
        {
          data: null,
          error: { message: "Forbidden: Admin access required" },
          meta: null,
        },
        { status: 403 }
      );
    }
    return NextResponse.next();
  }

  // Guard protected UI routes
  const isProtected = PROTECTED_PATHS.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isProtected && !user) {
    const loginUrl = new URL("/login", nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname + nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  // Guard /admin UI for ADMIN role only
  if ((pathname === "/admin" || pathname.startsWith("/admin/")) && user?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/?error=forbidden", nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/account/:path*",
    "/checkout/:path*",
    "/orders/:path*",
    "/admin/:path*",
    "/api/admin/:path*",
  ],
};

