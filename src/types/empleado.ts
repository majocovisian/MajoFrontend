// src/types/empleado.ts

export interface Empleado {
  id: number;
  name: string;
  type: string;
  role: string;
  area: string;
  status: "Activo" | "Inactivo";
  horario: string;
  photo: string;
}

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
