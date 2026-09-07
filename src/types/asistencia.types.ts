// src/types/asistencia.types.ts
export type CalendarDayStatus =
  | "presente"
  | "tarde"
  | "ausente"
  | "vacaciones"
  | "feriado"
  | "none";

export interface CalendarDay {
  id: string;
  day: number;
  status: CalendarDayStatus;
  isCurrentMonth: boolean;
  isActive?: boolean;
}

export type TipoMarca =
  | "entrada"
  | "inicio_break"
  | "fin_break"
  | "inicio_almuerzo"
  | "fin_almuerzo"
  | "salida";

export interface HorarioRegistro {
  id: string;
  id_empleado: string;
  entrada: string | null;
  inicio_break: string | null;
  fin_break: string | null;
  inicio_almuerzo: string | null;
  fin_almuerzo: string | null;
  salida: string | null;
  salida_automatica: boolean | null;
  estado: string | null;
  observacion: string | null;
  fecha: string | null;
  id_horario: string | null; // snapshot del horario al marcar entrada
  creado_en: string | null;
  actualizado_en: string | null;
}

export interface ReporteDiario {
  id: string;
  id_empleado: string;
  fecha: string;
  horas_laborales_minutos: number;
  tardanza_minutos: number;
  horas_extras_minutos: number;
  horas_faltantes_minutos: number;
  exceso_break: number;
  exceso_almuerzo: number;
  exceso_bano: number;
  es_feriado: boolean;
  es_no_laborable: boolean;
  justificado: boolean;
  id_feriado: string | null;
  observacion: string | null;
}

export interface EstadisticasMensuales {
  mes: string;
  asistencia_total: number;
  puntuales: number;
  tardanzas: number;
  faltas: number;
  horas_laborales_minutos: number;
  horas_extras_minutos: number;
  exceso_bano_minutos: number;
  tardanza_minutos?: number;
}

// Uniones limpias, sin espacios al final
export type EstadoCalendario =
  | "puntual"
  | "tardanza"
  | "falta"
  | "justificado"
  | "justificado_pendiente"
  | "feriado"
  | "jornada_parcial"
  | "no_laborable"
  | "semana_completa";

export type ColorCalendario =
  | "verde"
  | "amarillo"
  | "rojo"
  | "morado"
  | "azul_claro"
  | "celeste"
  | "naranja"
  | "gris";

export interface DiaCalendario {
  fecha: string;
  estado: EstadoCalendario;
  color: ColorCalendario;
  motivo?: string;
}

export interface WSAsistenciaRegistroActualizado {
  id_empleado: string;
  tipo: TipoMarca;
  registro: HorarioRegistro;
}

export interface WSAsistenciaCambio {
  id_empleado: string;
  tipo: TipoMarca;
  timestamp: string;
}

export interface WSAsistenciaError {
  mensaje: string;
}

export type ShiftState =
  | "NOT_STARTED"
  | "WORKING"
  | "BREAK"
  | "LUNCH"
  | "ENDED";

export interface EmployeeAttendanceState {
  shiftState: ShiftState;
  entradaStamp: string | null;
  salidaStamp: string | null;
  entradaTime?: number;
  salidaTime?: number;
  breakTime: number;
  lunchTime: number;
  bathTime: number;
  overtimeSeconds?: number;
  history: unknown[];
}
