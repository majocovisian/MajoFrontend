const ORDEN_ROL: Record<string, number> = {
  ADMIN: 0,
  SUPERVISOR: 1,
  EMPLEADO: 2,
  PRACTICANTE: 3,
};

// Roles sin match van al final, no se mezclan con "empleado".
const ORDEN_DESCONOCIDO = Object.keys(ORDEN_ROL).length;

function ordenRol(rol?: string | null): number {
  return ORDEN_ROL[(rol || "").toUpperCase()] ?? ORDEN_DESCONOCIDO;
}

/**
 * true si el rol es Admin o Supervisor. Nota: "Supervisor_Tecnico" no es un
 * rol - es el tipo_empleado (cargo) de alguien cuyo rol ya es "Supervisor",
 * así que la comparación exacta contra estos 4 roles es suficiente.
 */
export function esRolAdminOSupervisor(rol?: string | null): boolean {
  const base = (rol || "").toUpperCase();
  return base === "ADMIN" || base === "SUPERVISOR";
}

/**
 * Admin primero, luego supervisores, empleados y practicantes al final.
 * Array.sort es estable, así que dentro de cada rol se conserva el orden
 * alfabético que ya trae la lista del backend (obtenerUsuariosChat ordena
 * por nombres).
 */
export function ordenarPorRol<T extends { rol?: string | null }>(
  usuarios: T[],
): T[] {
  return [...usuarios].sort((a, b) => ordenRol(a.rol) - ordenRol(b.rol));
}
