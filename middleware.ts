// src/middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "secret");

type Rol = "admin" | "supervisor" | "empleado" | "practicante";
const TODOS: Rol[] = ["admin", "supervisor", "empleado", "practicante"];

const RUTAS: { prefix: string; roles: Rol[]; soloAsesor?: boolean }[] = [
  // SOLO ADMIN
  { prefix: "/empleados", roles: ["admin"] },
  { prefix: "/justificaciones", roles: ["admin"] },
  { prefix: "/banos", roles: ["admin"] },
  { prefix: "/tiempos", roles: ["admin"] },
  { prefix: "/documentos", roles: ["admin"] },
  { prefix: "/honorarios", roles: ["admin"] },
  { prefix: "/facturas", roles: ["admin"] },
  // ADMIN + SUPERVISOR
  { prefix: "/asistencia", roles: ["admin", "supervisor"] },
  { prefix: "/estadisticas", roles: ["admin", "supervisor"] },
  { prefix: "/equipos", roles: ["admin", "supervisor"] },
  { prefix: "/formularios", roles: ["admin", "supervisor"] },
  { prefix: "/exportar", roles: ["admin", "supervisor"] },
  // COMISIONES: admin/supervisor siempre; empleado solo Asesor
  { prefix: "/comision", roles: ["admin", "supervisor", "empleado"], soloAsesor: true },
  // RANKING sin practicante
  { prefix: "/ranking", roles: ["admin", "supervisor", "empleado"] },
  // NOTICIAS sin supervisor
  { prefix: "/noticias", roles: ["admin", "empleado", "practicante"] },
  // TODOS
  { prefix: "/menu_principal", roles: TODOS },
  { prefix: "/tareas", roles: TODOS },
  { prefix: "/chat", roles: TODOS },
  { prefix: "/perfil", roles: TODOS },
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("token")?.value;

  if (!token) return NextResponse.redirect(new URL("/login", req.url));

  let payload: any;
  try {
    const { payload: p } = await jwtVerify(token, SECRET);
    payload = p;
  } catch {
    const res = NextResponse.redirect(new URL("/login", req.url));
    res.cookies.delete("token");
    return res;
  }

  const rol = String(payload.rol ?? "").toLowerCase() as Rol;
  const cargo = String(payload.cargo ?? "").toLowerCase();

  const regla = RUTAS.find((r) => pathname.startsWith(r.prefix));
  if (regla) {
    const permitido =
      regla.roles.includes(rol) &&
      (!regla.soloAsesor || rol !== "empleado" || cargo.includes("asesor"));
    if (!permitido) {
      return NextResponse.redirect(new URL("/menu_principal", req.url));
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|images|uploads|favicon.ico|login|register).*)"],
};