import { EmployeeAttendanceState } from "@/types/asistencia.types";

export const mockEmployeesDashboard = [
  { id: "self", nombre: "Keneth David (Tú)", area: "Ventas", cargo: "Supervisor" },
  { id: "29481", nombre: "Ana Martínez", area: "Ventas", cargo: "Asesora de Ventas" },
  { id: "30122", nombre: "Roberto Pérez", area: "Marketing", cargo: "Diseñador Gráfico" },
  { id: "28554", nombre: "Lucia Castro", area: "IT", cargo: "Desarrolladora Full-Stack" },
  { id: "31099", nombre: "Jorge García", area: "RH", cargo: "Especialista de Reclutamiento" },
  { id: "29881", nombre: "Sofia Vega", area: "Logística", cargo: "Analista de Operaciones" }
];

export const initialEmployeeStatesMock: Record<string, EmployeeAttendanceState> = {
  self: {
    shiftState: 'NOT_STARTED',
    entradaStamp: null,
    salidaStamp: null,
    breakTime: 0,
    lunchTime: 0,
    bathTime: 0,
    history: []
  },
  "29481": {
    shiftState: 'NOT_STARTED',
    entradaStamp: null,
    salidaStamp: null,
    breakTime: 0,
    lunchTime: 0,
    bathTime: 0,
    history: []
  },
  "30122": {
    shiftState: 'WORKING',
    entradaStamp: '08:14 AM',
    salidaStamp: null,
    breakTime: 0,
    lunchTime: 0,
    bathTime: 0,
    history: [{ type: 'ENTRADA', time: '08:14 AM' }]
  },
  "28554": {
    shiftState: 'ENDED',
    entradaStamp: '08:00 AM',
    salidaStamp: '05:00 PM',
    breakTime: 900,
    lunchTime: 3600,
    bathTime: 600,
    history: [
      { type: 'ENTRADA', time: '08:00 AM' },
      { type: 'BREAK', time: '10:15 AM - 10:30 AM', duration: '15m' },
      { type: 'ALMUERZO', time: '01:00 PM - 02:00 PM', duration: '1h' },
      { type: 'BAÑO', time: '03:40 PM - 03:50 PM', duration: '10m' },
      { type: 'SALIDA', time: '05:00 PM' }
    ]
  },
  "31099": {
    shiftState: 'NOT_STARTED',
    entradaStamp: null,
    salidaStamp: null,
    breakTime: 0,
    lunchTime: 0,
    bathTime: 0,
    history: []
  },
  "29881": {
    shiftState: 'BREAK',
    entradaStamp: '08:06 AM',
    salidaStamp: null,
    breakTime: 345,
    lunchTime: 0,
    bathTime: 0,
    history: [
      { type: 'ENTRADA', time: '08:06 AM' }
    ]
  }
};
