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

export type ShiftState = 'NOT_STARTED' | 'WORKING' | 'BREAK' | 'LUNCH' | 'BATH' | 'ENDED';

export interface AttendanceHistoryEntry {
  type: string;
  time: string;
  duration?: string;
}

export interface EmployeeAttendanceState {
  shiftState: ShiftState;
  entradaStamp: string | null;
  salidaStamp: string | null;
  breakTime: number;
  lunchTime: number;
  bathTime: number;
  history: AttendanceHistoryEntry[];
}

export interface RegistroAsistencia {
  id: number;
  empleadoId: number;
  empleadoNombre: string;
  cargo?: string;
  area?: string;
  equipoId?: string;
  supervisorId?: number;
  fecha: string;
  estado: CalendarDayStatus;
  horaEntrada?: string;
  horaSalida?: string;
  observacion?: string;
}
