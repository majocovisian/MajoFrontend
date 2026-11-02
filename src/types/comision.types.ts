export type EstadoVentaBackend = "firmado" | "validado" | "cierre_completo" | "cancelada";

export const ESTADO_LABELS: Record<EstadoVentaBackend, string> = {
  firmado: "Firmado",
  validado: "Validado",
  cierre_completo: "Cierre Completo",
  cancelada: "Cancelada",
};

export const ESTADO_COLORS: Record<EstadoVentaBackend, string> = {
  firmado: "bg-amber-100 text-amber-600",
  validado: "bg-blue-100 text-blue-600",
  cierre_completo: "bg-emerald-100 text-emerald-600",
  cancelada: "bg-red-100 text-red-600",
};

export interface Venta {
  id: string;
  id_asesor: string;
  dni_cliente: string;
  nombre_cliente: string;
  campana: { id: string; nombre: string } | null;
  estado: EstadoVentaBackend;
  fecha_venta: string;
  creado_en: string;
  actualizado_en: string;
}

export interface MetricasComision {
  total: number;
  firmadas: number;
  cierres: number;
  canceladas: number;
}

export interface AsesorResumen {
  id_empleado: string;
  nombre: string;
  foto?: string | null;
  campana: string;
  equipo: string;
  ultima_fecha: string;
  ventas_count: number;
}

export interface Campana {
  id: string;
  nombre: string;
  descripcion?: string;
  activo: boolean;
}

export interface MisVentasResponse {
  ventas: Venta[];
  stats: MetricasComision;
}

export interface EquipoResponse {
  equipo: string;
  asesores: AsesorResumen[];
  stats: MetricasComision;
}

export interface AsesorVentasResponse {
  asesor: { id: string; nombre: string };
  ventas: Venta[];
  stats: MetricasComision;
}

export interface TodasVentasResponse {
  asesores: AsesorResumen[];
  stats: MetricasComision;
}
