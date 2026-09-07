import { initialEmployeesData } from "@/mocks/empleados.mock";
import type { Empleado } from "@/types/empleado.types";
import type { EntradaRanking } from "@/types/ranking.types";

function initials(employee: Empleado) {
  return `${employee.name[0] ?? ""}${employee.apellidos?.[0] ?? employee.name[1] ?? ""}`.toUpperCase();
}

function fullName(employee: Empleado) {
  return `${employee.name} ${employee.apellidos ?? ""}`.trim();
}

function buildEntry(employee: Empleado, index: number, value: number, format: "percent" | "count"): EntradaRanking {
  return {
    pos: index + 1,
    empleadoId: employee.id,
    nombre: fullName(employee),
    cargo: employee.role,
    area: "Sin área",
    puntuales: format === "percent" ? value : 0,
    tardanzas: 0,
    faltas: 0,
    porcentajeAsistencia: format === "percent" ? value : 0,
    diasLaborables: format === "percent" ? 20 : 0,
    tipoEmpleado: employee.type,
    equipoId: employee.equipoId,
    supervisorId: employee.supervisorId,
    valor: format === "percent" ? `${value}%` : `${value} ventas`,
    pct: format === "percent" ? value : Math.min(100, Math.round((value / 12) * 100)),
    avatar: initials(employee),
  };
}

const asistenciaBase = initialEmployeesData
  .filter((employee) => employee.status === "Activo")
  .filter((employee) => employee.type === "Empleado" || employee.type === "Supervisor")
  .map((employee, index) => ({
    employee,
    value: Math.max(82, 99 - index * 3 - (employee.type === "Supervisor" ? 1 : 0)),
  }))
  .sort((a, b) => b.value - a.value);

const ventasBase = initialEmployeesData
  .filter((employee) => employee.status === "Activo")
  .filter((employee) => employee.type === "Empleado")
  .map((employee, index) => ({
    employee,
    value: Math.max(3, 14 - index * 2 - (employee.role.toLowerCase().includes("soporte") ? 2 : 0)),
  }))
  .sort((a, b) => b.value - a.value);

export const asistenciaRankingMock: EntradaRanking[] = asistenciaBase.map(({ employee, value }, index) =>
  buildEntry(employee, index, value, "percent")
);

export const ventasRankingMock: EntradaRanking[] = ventasBase.map(({ employee, value }, index) =>
  buildEntry(employee, index, value, "count")
);
