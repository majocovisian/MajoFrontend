// src/features/dashboard/types/dashboard.types.ts

import type {
  HorarioRegistro,
  ReporteDiario,
  EstadisticasMensuales,
  DiaCalendario,
  ShiftState,
} from "@/types/asistencia.types";

export interface EmployeeUIData {
  id: string;
  nombre: string;
  tipoEmpleado: string;
  registroHoy: HorarioRegistro | null;
  reporteHoy: ReporteDiario | null;
  metricas: EstadisticasMensuales;
  calendario: DiaCalendario[];
  shiftState: ShiftState;
  lastEntryDate: string;
}

export interface KpiData {
  label: string;
  value: string;
  trend: string;
  trendUp: boolean;
}

export interface ChartDataEntry {
  periodo: string;
  temprano: number;
  tardanza: number;
  falta: number;
}

export interface ChartDataByPeriod {
  diario: ChartDataEntry[];
  semanal: ChartDataEntry[];
  mensual: ChartDataEntry[];
}

export interface RecentActivity {
  id: string;
  nombre: string;
  estado: string;
  hora: string;
  area: string;
}

export interface TopRanking {
  pos: number;
  nombre: string;
  valor: number;
  area: string;
  pct: number;
}

export interface DocumentInfo {
  id: string;
  name: string;
  category: string;
  date: string;
  size: string;
}

export interface ReceiptInfo {
  id: string;
  month: string;
  number: string;
  amount: number;
  date: string;
  status: string;
}
