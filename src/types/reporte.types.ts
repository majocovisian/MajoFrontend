export type TipoReporte = "diario" | "mensual" | "ventas" | "practicantes";

export interface Empleado {
  id: string;
  nombre: string;
  estado: string;
}

export interface ReporteDiarioParams {
  fecha?: string;
  estado?: "activo" | "inactivo" | "todos";
}

export interface ReporteMensualParams {
  mes: number;
  anio: number;
  empleadosIds?: string[];
  estado?: "activo" | "inactivo" | "todos";
}

export interface ReporteVentasParams {
  tipoPeriodo: "dia" | "mes";
  fecha: string;
  empleadosIds?: string[];
  estados?: string[];
  estadoEmpleados?: "activo" | "inactivo" | "todos";
}

export interface ReportePracticantesParams {
  mes: number;
  anio: number;
  practicantesIds?: string[];
}
