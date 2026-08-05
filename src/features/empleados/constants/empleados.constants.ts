// src/features/empleados/constants/empleados.constants.ts
import type { CatalogoKey } from "@/types/catalogo.types";
import type { EmpleadoFormType } from "../hooks/useEmpleadoForm";

export const EMPLEADO_TIPOS = [
  "Administrador",
  "Supervisor",
  "Estructura",
  "Empleado",
  "Practicante",
];
export const EMPLEADO_CARGOS_COLABORADOR: string[] = [];
export const EMPLEADO_CARGOS_PRACTICANTE: string[] = [];
export const EMPLEADO_CARGOS_SUPERVISOR: string[] = [];
export const EMPLEADO_CARGOS: string[] = [];
export const EMPLEADO_AREAS: string[] = [];
export const EMPLEADO_ESTADOS = ["Activo", "Inactivo"];
export const EMPLEADO_HORARIOS: string[] = [];
export const EMPLEADO_PAISES: string[] = [];
export const EMPLEADO_CIUDADES: string[] = [];
export const EMPLEADO_BANCOS: string[] = [];

export const CARGO_CATALOGO_BY_TYPE: Record<EmpleadoFormType, CatalogoKey> = {
  normal: "roles",
  practicante: "roles",
  supervisor: "roles",
};

export function getCargosByEmployeeType(_type: EmpleadoFormType): string[] {
  return [];
}
