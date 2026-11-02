import type { BanoDiario, BanoTurno } from "@/types/bano.types";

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
  id_horario: string | null;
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

export type ModoReporte = "recientes" | "todos";

export type FiltroEstado = "todos" | "puntual" | "tardanza" | "ausente";

export type TipoUsuario = "empleado" | "practicante";

export interface AsistenciaKpis {
  totalEmpleados: number;
  asistieron: number;
  puntuales: number;
  tardanzas: number;
  ausentes: number;
}

export interface RegistroAsistencia {
  id: string;
  empleadoNombre: string;
  cargo?: string;
  area?: string;

  estado:
  | "puntual"
  | "tardanza"
  | "ausente"
  | "sin_marcar"
  | "justificado"
  | "no_laborable"
  | "ASISTIÓ"
  | "EN CURSO"
  | "AUSENCIA";
  tipoUsuario?: TipoUsuario;

  horaEntrada: string | null;
  inicioBreak: string | null;
  finBreak: string | null;
  inicioAlmuerzo: string | null;
  finAlmuerzo: string | null;
  horaSalida: string | null;
  registroId: string | null;
  foto?: string | null;

  minutosTardanza?: number;
  breakExcedido?: boolean;
  almuerzoExcedido?: boolean;
  banoLimiteMin?: number;
  banoUsadoMin?: number;
  banoActivo?: boolean;
  banoActivoSeg?: number;

  tiempoBanoMin?: number;
  minutosTrabajados?: number;
}

export interface EmpleadoOption {
  id: string;
  nombre: string;
}

export interface EstadoDiaResponse {
  registro: HorarioRegistro | null;
  reporte: ReporteDiario | null;
  turnoBanoActivo: BanoTurno | null;
  banoDiario: BanoDiario | null;
  horarioHoy?: { es_laborable: boolean; hora_entrada: string | null; hora_salida: string | null } | null;
  limites?: { break_min: number; almuerzo_min: number; ventana_entrada_min: number } | null;
}

export interface DiaCalendarioMensual {
  fecha: string;
  diaSemana: number;
  estado: string;
  color: string;
  motivo?: string;
  entrada: string | null;
  salida: string | null;
  laborable?: boolean;
  futuro?: boolean;
  tardanza?: boolean;
  breakExcedido?: boolean;
  almuerzoExcedido?: boolean;
  inicioBreak?: string | null;
  finBreak?: string | null;
  inicioAlmuerzo?: string | null;
  finAlmuerzo?: string | null;
}

export interface MetricasCalendarioMensual {
  asistenciaPct: number;
  tardanzasPct: number;
  ausenciasPct: number;
}
