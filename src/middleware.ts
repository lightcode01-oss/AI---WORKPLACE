import { auth } from "@/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const session = await auth();
  const { pathname } = request.nextUrl;

  const protectedPaths = [
    "/dashboard", "/workers", "/crm", "/automation",
    "/analytics", "/knowledge", "/tasks",
  ];

  const isProtected = protectedPaths.some(p => pathname.startsWith(p));

  if (isProtected && !session?.user) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Already logged in and trying to visit /login → redirect to dashboard
  if (pathname === "/login" && session?.user) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/workers/:path*",
    "/crm/:path*",
    "/automation/:path*",
    "/analytics/:path*",
    "/knowledge/:path*",
    "/tasks/:path*",
    "/login",
  ],
};
