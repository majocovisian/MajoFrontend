import type { UserRole } from "@/types/auth.types";

export type RouteAccessRule = {
  path: string;
  roles: UserRole[];
  requiresAsesorForEmpleado?: boolean;
};

export const ROUTE_ACCESS_RULES: RouteAccessRule[] = [
  { path: "/empleados", roles: ["admin"] },
  { path: "/justificaciones", roles: ["admin"] },
  { path: "/banos", roles: ["admin"] },
  { path: "/tiempos", roles: ["admin"] },
  { path: "/documentos", roles: ["admin"] },
  { path: "/honorarios", roles: ["admin"] },
  { path: "/facturas", roles: ["admin"] },
  { path: "/asistencia", roles: ["admin", "supervisor"] },
  { path: "/estadisticas", roles: ["admin", "supervisor"] },
  { path: "/equipos", roles: ["admin", "supervisor"] },
  { path: "/formularios", roles: ["admin", "supervisor"] },
  { path: "/exportar", roles: ["admin", "supervisor"] },
  { path: "/reporte_diario", roles: ["admin", "supervisor"] },
  { path: "/comision", roles: ["admin", "supervisor", "empleado"], requiresAsesorForEmpleado: true },
  { path: "/ranking", roles: ["admin", "supervisor", "empleado"] },
  { path: "/noticias", roles: ["admin", "supervisor", "empleado", "practicante"] },
  { path: "/menu_principal", roles: ["admin", "supervisor", "empleado", "practicante"] },
  { path: "/tareas", roles: ["admin", "supervisor", "empleado", "practicante"] },
  { path: "/chat", roles: ["admin", "supervisor", "empleado", "practicante"] },
  { path: "/perfil", roles: ["admin", "supervisor", "empleado", "practicante"] },
];

export function normalizeRole(role?: string | null): UserRole | null {
  const normalized = (role ?? "").trim().toLowerCase();
  if (normalized === "admin") return "admin";
  if (normalized === "supervisor") return "supervisor";
  if (normalized === "empleado") return "empleado";
  if (normalized === "practicante") return "practicante";
  return null;
}

export function canAccessPath(
  role: string | null | undefined,
  pathname: string,
  cargo?: string | null,
): boolean {
  const normalizedRole = normalizeRole(role);
  if (!normalizedRole) return false;

  const safePath = pathname.startsWith("/") ? pathname : `/${pathname}`;

  const matchingRule = ROUTE_ACCESS_RULES.find((rule) => {
    if (safePath === rule.path) return true;
    return safePath.startsWith(`${rule.path}/`);
  });

  if (!matchingRule) {
    return safePath === "/login" || safePath === "/register" || safePath === "/" ? true : false;
  }

  if (!matchingRule.roles.includes(normalizedRole)) {
    return false;
  }

  if (matchingRule.requiresAsesorForEmpleado && normalizedRole === "empleado") {
    const cargoLower = (cargo ?? "").toLowerCase();
    return cargoLower.includes("asesor");
  }

  return true;
}
