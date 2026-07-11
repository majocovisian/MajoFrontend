// middleware.ts (Raíz del frontend)
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value; // ️ Ajusta 'token' al nombre real de tu cookie

  // Si NO hay token y está intentando acceder a ruta protegida → Redirigir a login
  if (!token && !request.nextUrl.pathname.startsWith("/login")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Si HAY token y está en login → Redirigir al menú (evita login doble)
  if (token && request.nextUrl.pathname.startsWith("/login")) {
    return NextResponse.redirect(new URL("/menu_principal", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.).*)", // Excluye archivos estáticos y APIs
  ],
};
