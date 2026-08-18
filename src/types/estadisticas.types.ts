// src/types/estadisticas.types.ts

// Filtros reales usados por la API /api/estadisticas/:anio/:mes/:id
export interface EstadisticaFiltros {
  empleadoId: string;
  mes: string;
  anio: string;
}

// Tarjeta de KPI (titulo + valor formateado)
export interface MetricCardData {
  t: string;
  v: string;
  i?: string;
}

// Estructura de la justificación detallada por día
export interface JustificacionDetalleCalendario {
  estado: "aprobado" | "pendiente" | "rechazado";
  tipo: string;
  motivo: string;
  comentario_admin: string | null;
  fecha_inicio: string;
  fecha_fin: string;
}

// Estructura de un dia devuelta por la API real
export interface DiaDetalle {
  dia: number;
  estado:
    | "libre"
    | "puntual"
    | "tardanza"
    | "falta"
    | "justificado"
    | "pendiente"
    | "feriado"
    | "no_laborable";
  registroId: string | null;
  entrada: string | null;
  inicio_break: string | null;
  fin_break: string | null;
  inicio_almuerzo: string | null;
  fin_almuerzo: string | null;
  salida: string | null;
  tardanza_minutos: number;
  horas_laborales_minutos: number;
  horas_extras_minutos: number;
  horas_faltantes_minutos: number;
  exceso_break: number;
  exceso_almuerzo: number;
  exceso_bano: number;
  justificado: boolean;
  esLaborable: boolean;
  esFuturo?: boolean;
  feriado?: FeriadoInfo | null;
  justificacionDetalle?: JustificacionDetalleCalendario | null;
}

// KPIs mensuales devueltos por la API
export interface KpisMensual {
  asistencias: number;
  puntual: number;
  tardanza: number;
  falta: number;
  justificaciones: number;
  tiempoTardanzaMinutos: number;
  tiempoBanoMinutos: number;
  feriados?: number;
  tiempoLaborableMinutos?: number;
  tiempoExtrasMinutos?: number;
  tiempoFaltantesMinutos?: number;
}

// Datos del empleado en la respuesta
export interface UsuarioResumen {
  id_empleado: string;
  nombres: string;
  apellidos: string;
  rol: { nombre: string };
  tipo_empleado: { nombre: string } | null;
}

// Respuesta completa de GET /api/estadisticas/:anio/:mes/:id
export interface ResumenPorRutaResponse {
  usuario: UsuarioResumen;
  dias: Record<string, DiaDetalle>;
  kpisMensual: KpisMensual;
}

// Formato plano que consumen calendario y modal del dia
export interface CalendarDayData {
  dia: number;
  estado: DiaDetalle["estado"];
  registroId: string | null;
  minutosTardanza: number;
  entrada: string | null;
  inicioBreak: string | null;
  finBreak: string | null;
  inicioAlmuerzo: string | null;
  finAlmuerzo: string | null;
  salida: string | null;
  justificacionDetalle?: JustificacionDetalleCalendario | null;
  feriado: FeriadoInfo | null;
  exceso_bano: number;
  exceso_break: number;
  exceso_almuerzo: number;
  esLaborable: boolean;
  esFuturo?: boolean;
}

export interface FeriadoInfo {
  id: string;
  nombre: string;
  tipo: "feriado" | "no_laborable" | "jornada_parcial";
  es_medio_dia: boolean;
  horas_extras_aplica: boolean;
}
