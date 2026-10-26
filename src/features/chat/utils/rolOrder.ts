const ORDEN_ROL: Record<string, number> = {
  ADMIN: 0,
  SUPERVISOR: 1,
  EMPLEADO: 2,
  PRACTICANTE: 3,
};

const ORDEN_DESCONOCIDO = Object.keys(ORDEN_ROL).length;

function ordenRol(rol?: string | null): number {
  return ORDEN_ROL[(rol || "").toUpperCase()] ?? ORDEN_DESCONOCIDO;
}

export function esRolAdminOSupervisor(rol?: string | null): boolean {
  const base = (rol || "").toUpperCase();
  return base === "ADMIN" || base === "SUPERVISOR";
}

export function ordenarPorRol<T extends { rol?: string | null }>(
  usuarios: T[],
): T[] {
  return [...usuarios].sort((a, b) => ordenRol(a.rol) - ordenRol(b.rol));
}
