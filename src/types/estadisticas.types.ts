export interface EstadisticaFiltros {
  empleadoId: string;
  mes: string;
  anio: string;
}

export interface MetricCardData {
  t: string;
  v: string;
  i?: string;
}

export interface JustificacionDetalleCalendario {
  estado: "aprobado" | "pendiente" | "rechazado";
  tipo: string;
  motivo: string;
  comentario_admin: string | null;
  fecha_inicio: string;
  fecha_fin: string;
}

export interface FeriadoInfo {
  id: string;
  nombre: string;
  tipo: "feriado" | "no_laborable" | "jornada_parcial";
  es_medio_dia: boolean;
  horas_extras_aplica: boolean;
}

export interface HorarioProgramado {
  entrada: string | null;
  salida: string | null;
  horario: string | null;
}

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
  horario_programado?: HorarioProgramado | null;
  sin_horario?: boolean;
  horario_id?: string | null;
  horario_nombre?: string | null;
  editable_masivo?: boolean;
  motivo_bloqueo_masivo?: string | null;
  semanaISO?: number;
}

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

export interface UsuarioResumen {
  id_empleado: string;
  nombres: string;
  apellidos: string;
  rol: { nombre: string };
  tipo_empleado: { nombre: string } | null;
}

export interface ResumenPorRutaResponse {
  usuario: UsuarioResumen;
  dias: Record<string, DiaDetalle>;
  kpisMensual: KpisMensual;
}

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
  horarioProgramado?: HorarioProgramado | null;
  sinHorario?: boolean;
  horarioId?: string | null;
  horarioNombre?: string | null;
  editableMasivo?: boolean;
  motivoBloqueoMasivo?: string | null;
  semanaISO?: number;
}
