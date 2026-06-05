import { initialEmployeesData } from "@/mocks/empleados.mock";
import type { Empleado } from "@/types/empleado.types";
import type { EntradaRanking } from "@/types/ranking.types";

function initials(employee: Empleado) {
  return `${employee.name[0] ?? ""}${employee.apellidos?.[0] ?? employee.name[1] ?? ""}`.toUpperCase();
}

function fullName(employee: Empleado) {
  return `${employee.name} ${employee.apellidos ?? ""}`.trim();
}

function buildEntry(employee: Empleado, index: number, value: number, format: "percent" | "money"): EntradaRanking {
  return {
    pos: index + 1,
    empleadoId: employee.id,
    nombre: fullName(employee),
    cargo: employee.role,
    area: employee.area,
    tipoEmpleado: employee.type,
    equipoId: employee.equipoId,
    supervisorId: employee.supervisorId,
    valor: format === "percent" ? `${value}%` : `$${value.toLocaleString("en-US")}`,
    pct: format === "percent" ? value : Math.min(100, Math.round((value / 14500) * 100)),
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
    value: 14500 - index * 1750 - (employee.role.toLowerCase().includes("soporte") ? 3800 : 0),
  }))
  .sort((a, b) => b.value - a.value);

export const asistenciaRankingMock: EntradaRanking[] = asistenciaBase.map(({ employee, value }, index) =>
  buildEntry(employee, index, value, "percent")
);

export const ventasRankingMock: EntradaRanking[] = ventasBase.map(({ employee, value }, index) =>
  buildEntry(employee, index, value, "money")
);
