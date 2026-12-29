import type {
  HorarioRegistro,
  ReporteDiario,
  EstadisticasMensuales,
  DiaCalendario,
  ShiftState,
} from "@/types/asistencia.types";
import type { TipoMarca } from "@/types/asistencia.types";
import type { CalendarDayData } from "@/types/estadisticas.types";
import type { BanoDiario, BanoTurno } from "@/types/bano.types";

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

export interface UseAttendanceLogicReturn {
  user: any;
  empData: {
    nombre: string;
    registroHoy: HorarioRegistro | null;
    reporteHoy: ReporteDiario | null;
    calendario: DiaCalendario[];
  };
  socketStatus: "conectado" | "desconectado";
  selectedEmployee: string;
  shiftState: ShiftState;
  loading: TipoMarca | null;
  handleAction: (tipo: TipoMarca) => Promise<void>;
  puedeMarcarEntrada: boolean;
  horarioHoy: { es_laborable: boolean; hora_entrada: string | null; hora_salida: string | null } | null;
  ventanaEntradaOk: boolean;
  horaHabilitada: string | null;
  limitesBreakAlmuerzo: {
    break_min: number;
    almuerzo_min: number;
    ventana_entrada_min: number;
  } | null;
  puedeMarcarSalida: boolean;
  puedeIniciarBreak: boolean;
  puedeFinalizarBreak: boolean;
  puedeIniciarAlmuerzo: boolean;
  puedeFinalizarAlmuerzo: boolean;
  registroActual: HorarioRegistro | null;
  reporteHoy: ReporteDiario | null;
  turnoBanoActivo: BanoTurno | null;
  banoDiario: BanoDiario | null;
  timeFilter: string;
  userRole: string;
  displayedMes: string;
  displayedAnio: string;
  viewingPrevMonth: boolean;
  setViewingPrevMonth: (v: boolean | ((prev: boolean) => boolean)) => void;
  monthLabel: string;
  daysInMonth: number;
  firstWeekday: number;
  dia: string | null;
  estadisticasMensuales: EstadisticasMensuales | null;
  calendarioSemanal: DiaCalendario[] | null;
  calendarioMes: CalendarDayData[] | null;
}

export interface KpisHoy {
  empleadosActivos: number;
  asistenciaPorcentaje: number;
  presentes: number;
  tardanzas: number;
  ausentes: number;
  activosNuevosMes: number;
  presentesAyer: number;
  tardanzasAyer: number;
  ausentesAyer: number;
}

export interface SerieDataPoint {
  periodo: string;
  temprano: number;
  tardanza: number;
  falta: number;
}

export interface RegistroReciente {
  id: string;
  nombre: string;
  estado: "Puntual" | "Tardanza";
  hora: string | null;
  foto: string | null;
  tipoEmpleado?: "Empleado" | "Practicante"; 
}

export interface Top5Item {
  pos: number;
  empleadoId: number;
  nombre: string;
  porcentaje: number;
}

export interface DesgloseHoy {
  temprano: number;
  tardanza: number;
  falta: number;
  descanso: number; 
}

export interface PanelAdminResponse {
  kpisHoy: KpisHoy;
  serie: SerieDataPoint[];
  registrosRecientes: RegistroReciente[];
  top5Mes: Top5Item[];
  desgloseHoy: DesgloseHoy;
}
