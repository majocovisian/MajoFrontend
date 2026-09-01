import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { canAccessPath, normalizeRole } from "@/lib/route-access";

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "secret");

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/login" || pathname === "/register" || pathname === "/") {
    return NextResponse.next();
  }

  const token = req.cookies.get("token")?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  let payload: any;
  try {
    const { payload: decoded } = await jwtVerify(token, SECRET);
    payload = decoded;
  } catch {
    const res = NextResponse.redirect(new URL("/login", req.url));
    res.cookies.delete("token");
    return res;
  }

  const role = normalizeRole(String(payload.rol ?? ""));
  const cargo = String(payload.cargo ?? "");

  if (!role || !canAccessPath(role, pathname, cargo)) {
    return NextResponse.redirect(new URL("/menu_principal", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|images|uploads|favicon.ico|login|register).*)"],
};