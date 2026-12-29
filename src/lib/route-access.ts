import type { UserRole } from "@/types/auth.types";

export type RouteAccessRule = {
  path: string;
  roles: UserRole[];
  requiresAsesorForEmpleado?: boolean;
};

export const ROUTE_ACCESS_RULES: RouteAccessRule[] = [
  { path: "/empleados", roles: ["admin"] },
  { path: "/justificaciones", roles: ["admin"] },
  { path: "/banos", roles: ["admin", "supervisor"] },
  { path: "/horarios-feriados", roles: ["admin"] },
  { path: "/documentos", roles: ["admin"] },
  { path: "/honorarios", roles: ["admin"] },
  { path: "/facturas", roles: ["admin"] },
  { path: "/control-asistencia", roles: ["admin", "supervisor"] },
  { path: "/estadisticas", roles: ["admin", "supervisor"] },
  { path: "/equipos", roles: ["admin", "supervisor"] },
  { path: "/formularios-rrhh", roles: ["admin", "supervisor"] },
  { path: "/reportes", roles: ["admin", "supervisor"] },
  { path: "/reporte-diario", roles: ["admin", "supervisor"] },
  { path: "/comisiones", roles: ["admin", "supervisor", "empleado"], requiresAsesorForEmpleado: true },
  // Las tablas de Ventas se reparten por permisos: la vista y el servidor deciden qué ve cada empleado.
  { path: "/ventas", roles: ["admin", "supervisor", "empleado", "practicante"] },
  { path: "/plantillas", roles: ["admin"] },
  { path: "/bases", roles: ["admin", "empleado"], requiresAsesorForEmpleado: true },
  { path: "/ranking", roles: ["admin", "supervisor", "empleado"] },
  { path: "/noticias", roles: ["admin", "supervisor", "empleado", "practicante"] },
  { path: "/inicio", roles: ["admin", "supervisor", "empleado", "practicante"] },
  { path: "/tareas", roles: ["admin", "supervisor", "empleado", "practicante"] },
  { path: "/chat", roles: ["admin", "supervisor", "empleado", "practicante"] },
  { path: "/perfil", roles: ["admin", "supervisor", "empleado", "practicante"] },
];

const CARGOS_ASESOR = ["asesor", "asesor vodafone"];

export function esCargoAsesor(cargo?: string | null): boolean {
  const normalized = (cargo ?? "").trim().replace(/[\s_]+/g, " ").toLowerCase();
  return CARGOS_ASESOR.includes(normalized);
}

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
    return esCargoAsesor(cargo);
  }

  return true;
}
