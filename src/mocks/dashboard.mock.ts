import type { EmployeeData } from "@/types/dashboard.types";

export const kpiDataMock = [
  { label: "Empleados Activos", value: "70", trend: "+2 este mes", trendUp: true },
  { label: "Asistencia Hoy", value: "94.3%", trend: "+1.2% vs ayer", trendUp: true },
  { label: "Tardanzas Hoy", value: "14", trend: "+3 vs ayer", trendUp: false },
  { label: "Ausentes Hoy", value: "4", trend: "-1 vs ayer", trendUp: true },
];

export const chartDataByPeriodMock = {
  diario: [
    { periodo: "06:00", temprano: 12, tardanza: 0, falta: 0 },
    { periodo: "07:00", temprano: 28, tardanza: 2, falta: 0 },
    { periodo: "08:00", temprano: 42, tardanza: 8, falta: 1 },
    { periodo: "09:00", temprano: 48, tardanza: 14, falta: 3 },
    { periodo: "10:00", temprano: 50, tardanza: 15, falta: 4 },
    { periodo: "11:00", temprano: 51, tardanza: 15, falta: 4 },
    { periodo: "12:00", temprano: 52, tardanza: 14, falta: 4 },
  ],
  semanal: [
    { periodo: "Lun", temprano: 58, tardanza: 8, falta: 4 },
    { periodo: "Mar", temprano: 62, tardanza: 5, falta: 3 },
    { periodo: "Mié", temprano: 54, tardanza: 12, falta: 4 },
    { periodo: "Jue", temprano: 60, tardanza: 7, falta: 3 },
    { periodo: "Vie", temprano: 57, tardanza: 9, falta: 4 },
    { periodo: "Sáb", temprano: 44, tardanza: 3, falta: 13 },
    { periodo: "Hoy", temprano: 52, tardanza: 14, falta: 4 },
  ],
  mensual: [
    { periodo: "Sem 1", temprano: 240, tardanza: 32, falta: 8 },
    { periodo: "Sem 2", temprano: 255, tardanza: 28, falta: 12 },
    { periodo: "Sem 3", temprano: 248, tardanza: 35, falta: 10 },
    { periodo: "Sem 4", temprano: 260, tardanza: 22, falta: 7 },
  ],
};

export const recentActivityMock = [
  { id: "29481", nombre: "Ana Martínez", estado: "Puntual", hora: "08:00 AM", area: "Ventas" },
  { id: "30122", nombre: "Roberto Pérez", estado: "Tardanza", hora: "08:14 AM", area: "Marketing" },
  { id: "28554", nombre: "Lucia Castro", estado: "Ausente", hora: "--:--", area: "IT" },
  { id: "31099", nombre: "Jorge García", estado: "Puntual", hora: "07:55 AM", area: "RH" },
  { id: "29881", nombre: "Sofia Vega", estado: "Tardanza", hora: "08:06 AM", area: "Logística" },
];

export const topRankingMock = [
  { pos: 1, nombre: "Elena Rodríguez", valor: 42, area: "Ventas Directas", pct: 98 },
  { pos: 2, nombre: "Marcos Silva", valor: 41, area: "Cuentas Clave", pct: 96 },
  { pos: 3, nombre: "Ana Belén", valor: 40, area: "Ventas Directas", pct: 94 },
  { pos: 4, nombre: "Carlos Ruiz", valor: 38, area: "Ventas", pct: 91 },
  { pos: 5, nombre: "Sandra Ruiz", valor: 36, area: "Cuentas Clave", pct: 88 },
];

// Default mock database containing role details, stats, calendar, and timestamps
export const defaultEmployeeDataMock: Record<string, EmployeeData> = {
  "Keneth David": {
    cargo: "Asesor de Ventas",
    lastEntryDate: null,
    area: "RRHH",
    tipoEmpleado: "Administrativo",
    shiftState: "NOT_STARTED",
    breakLunchSeconds: 3900, // 01:05:00
    bathSeconds: 164, // 2:44
    breakStartTime: 0,
    bathStartTime: 0,
    breakSeconds: 900,
    lunchSeconds: 3000,
    workingSeconds: 0,
    overtimeSeconds: 0,
    overtimeStartTime: 0,
    registeredTimes: {
      entrada: "--:--",
      breakInicio: "--:--",
      breakFin: "--:--",
      almuerzoInicio: "--:--",
      almuerzoFin: "--:--",
      bañoInicio: "--:--",
      bañoFin: "--:--",
      salida: "--:--"
    },
    metrics: {
      asistencias: "20 / 22",
      puntualidad: "95%",
      tardanzas: "1",
      faltas: "3",
      tiempoTardanza: "01:05:00",
      excesoBano: "2:44",
      horasLaboralesMes: "168 hrs",
      horasExtrasMes: "12 hrs"
    },
    calendar: [
      { dia: 2, valor: "08:00", tipo: "asistencia", mes: "10", anio: "2025" },
      { dia: 3, valor: "08:15", tipo: "tardanza", mes: "10", anio: "2025" },
      { dia: 8, valor: "FALTA", tipo: "falta", mes: "10", anio: "2025" },
      { dia: 15, valor: "07:55", tipo: "asistencia", mes: "10", anio: "2025" },
      { dia: 17, valor: "08:22", tipo: "tardanza", mes: "10", anio: "2025" }
    ]
  },
  "María López": {
    cargo: "Analista Senior",
    lastEntryDate: null,
    area: "Operaciones",
    tipoEmpleado: "Operativo",
    shiftState: "NOT_STARTED",
    breakLunchSeconds: 2700, // 00:45:00
    bathSeconds: 120, // 2:00
    breakStartTime: 0,
    bathStartTime: 0,
    breakSeconds: 900,
    lunchSeconds: 1800,
    workingSeconds: 0,
    overtimeSeconds: 0,
    overtimeStartTime: 0,
    registeredTimes: {
      entrada: "--:--",
      breakInicio: "--:--",
      breakFin: "--:--",
      almuerzoInicio: "--:--",
      almuerzoFin: "--:--",
      bañoInicio: "--:--",
      bañoFin: "--:--",
      salida: "--:--"
    },
    metrics: {
      asistencias: "21 / 22",
      puntualidad: "98%",
      tardanzas: "0",
      faltas: "1",
      tiempoTardanza: "00:45:00",
      excesoBano: "2:00",
      horasLaboralesMes: "172 hrs",
      horasExtrasMes: "6 hrs"
    },
    calendar: [
      { dia: 2, valor: "07:50", tipo: "asistencia", mes: "10", anio: "2025" },
      { dia: 8, valor: "FALTA", tipo: "falta", mes: "10", anio: "2025" },
      { dia: 15, valor: "08:02", tipo: "asistencia", mes: "10", anio: "2025" }
    ]
  },
  "Carlos Paredes": {
    cargo: "Auxiliar Técnico",
    lastEntryDate: null,
    area: "Operaciones",
    tipoEmpleado: "Operativo",
    shiftState: "NOT_STARTED",
    breakLunchSeconds: 3200, // 00:53:20
    bathSeconds: 300, // 5:00
    breakStartTime: 0,
    bathStartTime: 0,
    breakSeconds: 600,
    lunchSeconds: 2600,
    workingSeconds: 0,
    overtimeSeconds: 0,
    overtimeStartTime: 0,
    registeredTimes: {
      entrada: "--:--",
      breakInicio: "--:--",
      breakFin: "--:--",
      almuerzoInicio: "--:--",
      almuerzoFin: "--:--",
      bañoInicio: "--:--",
      bañoFin: "--:--",
      salida: "--:--"
    },
    metrics: {
      asistencias: "19 / 22",
      puntualidad: "90%",
      tardanzas: "2",
      faltas: "3",
      tiempoTardanza: "00:53:20",
      excesoBano: "5:00",
      horasLaboralesMes: "158 hrs",
      horasExtrasMes: "18 hrs"
    },
    calendar: [
      { dia: 3, valor: "08:30", tipo: "tardanza", mes: "10", anio: "2025" },
      { dia: 15, valor: "FALTA", tipo: "falta", mes: "10", anio: "2025" }
    ]
  },
  "Ana Torres": {
    cargo: "Supervisor de Ventas",
    lastEntryDate: null,
    area: "Ventas",
    tipoEmpleado: "Supervisión",
    shiftState: "NOT_STARTED",
    breakLunchSeconds: 3600, // 01:00:00
    bathSeconds: 90, // 1:30
    breakStartTime: 0,
    bathStartTime: 0,
    breakSeconds: 900,
    lunchSeconds: 2700,
    workingSeconds: 0,
    overtimeSeconds: 0,
    overtimeStartTime: 0,
    registeredTimes: {
      entrada: "--:--",
      breakInicio: "--:--",
      breakFin: "--:--",
      almuerzoInicio: "--:--",
      almuerzoFin: "--:--",
      bañoInicio: "--:--",
      bañoFin: "--:--",
      salida: "--:--"
    },
    metrics: {
      asistencias: "22 / 22",
      puntualidad: "100%",
      tardanzas: "0",
      faltas: "0",
      tiempoTardanza: "01:00:00",
      excesoBano: "1:30",
      horasLaboralesMes: "176 hrs",
      horasExtrasMes: "4 hrs"
    },
    calendar: [
      { dia: 2, valor: "07:45", tipo: "asistencia", mes: "10", anio: "2025" },
      { dia: 16, valor: "07:50", tipo: "asistencia", mes: "10", anio: "2025" }
    ]
  }
}

export const initialDocumentsMock = [
  { id: "1", name: "Contrato_Laboral_2025.pdf", category: "Contrato", date: "2025-01-10", size: "2.4 MB" },
  { id: "2", name: "CV_Keneth_David_Actualizado.pdf", category: "CV", date: "2025-02-15", size: "1.1 MB" },
  { id: "3", name: "DNI_Copia_Color.pdf", category: "Identificación", date: "2025-01-05", size: "850 KB" }
]

export const initialReceiptsMock = [
  { id: "1", month: "Enero", number: "E001-0024", amount: 1500, date: "2025-01-31", status: "Aprobado" },
  { id: "2", month: "Febrero", number: "E001-0038", amount: 1500, date: "2025-02-28", status: "Aprobado" },
  { id: "3", month: "Marzo", number: "E001-0051", amount: 1500, date: "2025-03-31", status: "Pendiente" }
]
