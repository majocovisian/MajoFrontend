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

// Estructura de un dia devuelta por la API real
export interface DiaDetalle {
  dia: number;
  estado: "libre" | "puntual" | "tardanza" | "falta" | "justificado";
  registroId: string | null;
  entrada: string | null;
  inicio_break: string | null;
  fin_break: string | null;
  inicio_almuerzo: string | null;
  fin_almuerzo: string | null;
  salida: string | null;
  tardanza_minutos: number;
  exceso_bano: number;
  justificado: boolean;
  esLaborable: boolean;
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

// Formato plano que consume el componente de calendario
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
}
