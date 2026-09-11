import type { EmpleadoFormType } from "../hooks/useEmpleadoForm";

export const EMPLEADO_TIPOS = [
  "Administrador",
  "Supervisor",
  "Empleado",
  "Practicante",
];
export const EMPLEADO_CARGOS_COLABORADOR = [
  "Agente",
  "Asesor",
  "Asesor_Vodafone",
  "Backoffice",
  "Cerrador",
  "Fidelizacion",
];
export const EMPLEADO_CARGOS_PRACTICANTE = [
  "Marketing",
  "Desarrollador",
  "Soporte_Tecnico",
  "Diseño",
  "Recursos_Humanos",
  "Contabilidad",
  "Ventas",
  "Data y Reportes",
];
export const EMPLEADO_CARGOS_SUPERVISOR = ["Supervisor", "Supervisor_Campaña"];
export const EMPLEADO_CARGOS_ADMIN = ["Administrador"];
export const EMPLEADO_CARGOS = [
  ...EMPLEADO_CARGOS_COLABORADOR,
  ...EMPLEADO_CARGOS_PRACTICANTE,
  ...EMPLEADO_CARGOS_SUPERVISOR,
  ...EMPLEADO_CARGOS_ADMIN,
];
export const EMPLEADO_ESTADOS = ["Activo", "Inactivo"];
export const EMPLEADO_HORARIOS = [
  "Turno 1",
  "Turno 2",
  "Turno 3",
  "Turno 4",
  "Turno 5",
  "Turno 6",
  "Turno 7",
  "Turno 8",
];
export const EMPLEADO_NACIONALIDADES = ["Peru", "Venezuela"];
export const EMPLEADO_DISTRITOS = [
  "Barranco",
  "Callao",
  "Carabayllo",
  "Comas",
  "El Agustino",
  "Los Olivos",
  "Puente Piedra",
  "San Juan de Lurigancho",
  "San Juan de Miraflores",
  "San Martín de Porres",
];
export const EMPLEADO_BANCOS = [
  "BCP",
  "BBVA",
  "Interbank",
  "Scotiabank",
  "BanBif",
];
export const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export interface DocRule {
  max: number;
  soloNumeros: boolean;
  placeholder: string;
  hint: string;
}
export const DOC_RULES: Record<string, DocRule> = {
  DNI: {
    max: 8,
    soloNumeros: true,
    placeholder: "12345678",
    hint: "8 dígitos",
  },
  Pasaporte: {
    max: 9,
    soloNumeros: false,
    placeholder: "A12345678",
    hint: "Alfanumérico, máx. 9",
  },
  "Carnet de Extranjería": {
    max: 12,
    soloNumeros: true,
    placeholder: "000123456789",
    hint: "Máx. 12 dígitos",
  },
};

/** Normaliza a minúsculas sin acentos para buscar la regla correcta */
function normalizarTipo(tipo: string): string {
  return tipo
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export const getDocRule = (tipo: string): DocRule => {
  if (!tipo) return DOC_RULES.DNI;
  // Búsqueda exacta primero
  if (DOC_RULES[tipo]) return DOC_RULES[tipo];
  // Búsqueda normalizada
  const norm = normalizarTipo(tipo);
  if (norm === "dni") return DOC_RULES.DNI;
  if (norm.includes("pasaporte")) return DOC_RULES.Pasaporte;
  if (norm.includes("carnet") || norm.includes("extranjeri") || norm === "ce")
    return DOC_RULES["Carnet de Extranjería"];
  return DOC_RULES.DNI;
};
export function limpiarDocumento(valor: string, rule: DocRule): string {
  const limpio = rule.soloNumeros
    ? valor.replace(/\D/g, "")
    : valor.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return limpio.slice(0, rule.max);
}
export function limpiarTelefono(valor: string): string {
  return valor.replace(/\D/g, "").slice(0, 9);
}
export function getCargosByEmployeeType(type: EmpleadoFormType): string[] {
  if (type === "admin") return EMPLEADO_CARGOS_ADMIN;
  if (type === "supervisor") return EMPLEADO_CARGOS_SUPERVISOR;
  if (type === "practicante") return EMPLEADO_CARGOS_PRACTICANTE;
  return EMPLEADO_CARGOS_COLABORADOR;
}
