import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "session";

async function getPayload(request: NextRequest): Promise<{ role?: string } | null> {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    return payload as { role?: string };
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const payload = await getPayload(request);
  const isAuth = Boolean(payload?.role);
  const role = payload?.role;

  if (path.startsWith("/farmer") || path.startsWith("/retailer")) {
    if (!isAuth) {
      const login = new URL("/login", request.url);
      login.searchParams.set("from", path);
      return NextResponse.redirect(login);
    }
    if (path.startsWith("/farmer") && role !== "farmer") {
      return NextResponse.redirect(new URL("/retailer", request.url));
    }
    if (path.startsWith("/retailer") && role !== "retailer") {
      return NextResponse.redirect(new URL("/farmer", request.url));
    }
  }

  if (path === "/login" || path === "/register") {
    if (isAuth) {
      const dest = role === "farmer" ? "/farmer" : "/retailer";
      return NextResponse.redirect(new URL(dest, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/farmer/:path*", "/retailer/:path*", "/login", "/register"],
};
