import { initialEmployeesData } from "@/mocks/empleados.mock";
import type { EmployeeAttendanceState } from "@/types/asistencia.types";

export const mockEmployeesDashboard = initialEmployeesData
  .filter((employee) => employee.type === "Empleado" || employee.type === "Supervisor")
  .map((employee) => ({
    id: String(employee.id),
    nombre: `${employee.name} ${employee.apellidos ?? ""}`.trim(),
    area: employee.area,
    cargo: employee.role,
    equipoId: employee.equipoId,
    supervisorId: employee.supervisorId,
  }));

function stateForEmployee(index: number): EmployeeAttendanceState {
  const states: EmployeeAttendanceState[] = [
    {
      shiftState: "WORKING",
      entradaStamp: "08:00 AM",
      salidaStamp: null,
      breakTime: 0,
      lunchTime: 0,
      bathTime: 0,
      history: [{ type: "ENTRADA", time: "08:00 AM" }],
    },
    {
      shiftState: "WORKING",
      entradaStamp: "08:14 AM",
      salidaStamp: null,
      breakTime: 0,
      lunchTime: 0,
      bathTime: 0,
      history: [{ type: "ENTRADA", time: "08:14 AM" }],
    },
    {
      shiftState: "ENDED",
      entradaStamp: "08:03 AM",
      salidaStamp: "05:00 PM",
      breakTime: 900,
      lunchTime: 3600,
      bathTime: 600,
      history: [
        { type: "ENTRADA", time: "08:03 AM" },
        { type: "BREAK", time: "10:15 AM - 10:30 AM", duration: "15m" },
        { type: "ALMUERZO", time: "01:00 PM - 02:00 PM", duration: "1h" },
        { type: "BAÑO", time: "03:40 PM - 03:50 PM", duration: "10m" },
        { type: "SALIDA", time: "05:00 PM" },
      ],
    },
    {
      shiftState: "NOT_STARTED",
      entradaStamp: null,
      salidaStamp: null,
      breakTime: 0,
      lunchTime: 0,
      bathTime: 0,
      history: [],
    },
    {
      shiftState: "BREAK",
      entradaStamp: "08:06 AM",
      salidaStamp: null,
      breakTime: 345,
      lunchTime: 0,
      bathTime: 0,
      history: [{ type: "ENTRADA", time: "08:06 AM" }],
    },
  ];

  return states[index % states.length];
}

export const initialEmployeeStatesMock: Record<string, EmployeeAttendanceState> = Object.fromEntries(
  initialEmployeesData
    .filter((employee) => employee.type === "Empleado" || employee.type === "Supervisor")
    .map((employee, index) => [String(employee.id), stateForEmployee(index)])
);
