import { initialOptionsDataMock } from "@/mocks/catalogo.mock";
import type { CatalogoKey } from "@/types/catalogo.types";
import type { EmpleadoFormType } from "../hooks/useEmpleadoForm";

export const EMPLEADO_TIPOS = ["Administrador", "Supervisor", "Estructura", "Empleado", "Practicante"];
export const EMPLEADO_CARGOS_COLABORADOR = initialOptionsDataMock.cargosColaborador.map((option) => option.name);
export const EMPLEADO_CARGOS_PRACTICANTE = initialOptionsDataMock.cargosPracticante.map((option) => option.name);
export const EMPLEADO_CARGOS_SUPERVISOR = initialOptionsDataMock.cargosSupervisor.map((option) => option.name);
export const EMPLEADO_CARGOS = [
  ...EMPLEADO_CARGOS_COLABORADOR,
  ...EMPLEADO_CARGOS_PRACTICANTE,
  ...EMPLEADO_CARGOS_SUPERVISOR,
];
export const EMPLEADO_AREAS = initialOptionsDataMock.areas.map((option) => option.name);
export const EMPLEADO_ESTADOS = ["Activo", "Inactivo"];
export const EMPLEADO_HORARIOS = initialOptionsDataMock.horarios.map((option) => option.name);
export const EMPLEADO_PAISES = initialOptionsDataMock.paises.map((option) => option.name);
export const EMPLEADO_CIUDADES = initialOptionsDataMock.ciudades.map((option) => option.name);
export const EMPLEADO_BANCOS = initialOptionsDataMock.bancos.map((option) => option.name);

export const CARGO_CATALOGO_BY_TYPE: Record<EmpleadoFormType, CatalogoKey> = {
  normal: "cargosColaborador",
  practicante: "cargosPracticante",
  supervisor: "cargosSupervisor",
};

export function getCargosByEmployeeType(type: EmpleadoFormType) {
  return initialOptionsDataMock[CARGO_CATALOGO_BY_TYPE[type]].map((option) => option.name);
}
