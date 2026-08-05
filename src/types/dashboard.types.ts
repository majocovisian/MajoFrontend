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

export interface EmployeeData {
  id: number;
  lastEntryDate: any;
  cargo: string;
  area: string;
  tipoEmpleado: string;
  shiftState: string;
  breakLunchSeconds: number;
  bathSeconds: number;
  breakStartTime: number;
  bathStartTime: number;
  breakSeconds?: number;
  lunchSeconds?: number;
  workingSeconds?: number;
  overtimeSeconds?: number;
  overtimeStartTime?: number;
  workingStartTime?: number;
  registeredTimes: {
    entrada: string;
    salida: string; // ✅ AGREGAR ESTA LÍNEA (faltaba)
    breakInicio: string;
    breakFin: string;
    almuerzoInicio: string;
    almuerzoFin: string;
    bañoInicio: string;
    bañoFin: string;
  };
  metrics: {
    asistencias: string;
    puntualidad: string;
    tardanzas: string;
    faltas: string;
    tiempoTardanza: string;
    excesoBano: string;
    horasLaboralesMes?: string;
    horasExtrasMes?: string;
  };
  calendar: Array<{
    dia: number;
    valor: string;
    tipo: string;
    mes: string;
    anio: string;
  }>;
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
