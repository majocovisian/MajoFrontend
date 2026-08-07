// Estados de venta tal como los guarda el backend en la base de datos.
export type EstadoVentaBackend = "firmado" | "cierre_completo" | "cancelada";

// Mapeo de estados del backend a texto legible para mostrar en la interfaz.
export const ESTADO_LABELS: Record<EstadoVentaBackend, string> = {
  firmado: "Firmado",
  cierre_completo: "Cierre Completo",
  cancelada: "Cancelada",
};

// Colores de badge según el estado de la venta.
export const ESTADO_COLORS: Record<EstadoVentaBackend, string> = {
  firmado: "bg-amber-100 text-amber-600",
  cierre_completo: "bg-emerald-100 text-emerald-600",
  cancelada: "bg-red-100 text-red-600",
};

// Tipo de una venta tal como viene del backend después de serializar.
// Se agregan creado_en y actualizado_en para las columnas de fecha.
export interface Venta {
  id: string;
  id_asesor: string;
  dni_cliente: string;
  nombre_cliente: string;
  campana: { nombre: string } | null;
  estado: EstadoVentaBackend;
  fecha_venta: string;
  creado_en: string;
  actualizado_en: string;
}

// Métricas calculadas por el backend para las cards de estadísticas.
export interface MetricasComision {
  total: number;
  firmadas: number;
  cierres: number;
  canceladas: number;
}

// Resumen de un asesor para la tabla de listado del supervisor/admin.
export interface AsesorResumen {
  id_empleado: string;
  nombre: string;
  campana: string;
  equipo: string;
  ultima_fecha: string;
  ventas_count: number;
}

// Respuesta de la API de campañas para poblar el select del formulario.
export interface Campana {
  id: string;
  nombre: string;
}

// Estructura de respuesta del endpoint mis-ventas del empleado.
export interface MisVentasResponse {
  ventas: Venta[];
  stats: MetricasComision;
}

// Estructura de respuesta del endpoint equipo del supervisor.
export interface EquipoResponse {
  equipo: string;
  asesores: AsesorResumen[];
  stats: MetricasComision;
}

// Estructura de respuesta del endpoint ventas de un asesor específico.
export interface AsesorVentasResponse {
  asesor: { id: string; nombre: string };
  ventas: Venta[];
  stats: MetricasComision;
}

// Estructura de respuesta del endpoint todas del admin.
export interface TodasVentasResponse {
  asesores: AsesorResumen[];
  stats: MetricasComision;
}
