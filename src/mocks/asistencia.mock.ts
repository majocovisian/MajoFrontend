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

// 🟢 BUENA PRÁCTICA: Cambiamos todos los estados de prueba a "NOT_STARTED" 
// para que ningún empleado aparezca bloqueado al iniciar la app.
function stateForEmployee(index: number): EmployeeAttendanceState {
  return {
    shiftState: "NOT_STARTED", // Antes había un "ENDED" aquí que bloqueaba la UI
    entradaStamp: null,
    salidaStamp: null,
    breakTime: 0,
    lunchTime: 0,
    bathTime: 1200,
    history: [], // Historial limpio para pruebas
  };
}

// Generamos el objeto base indexado por IDs reales de tus empleados
const baseStates: Record<string, any> = {};
mockEmployeesDashboard.forEach((emp, index) => {
  baseStates[emp.id] = stateForEmployee(index);
});

// Incluimos el fallback de "self" por si acaso tu hook lo busca así
baseStates["self"] = {
  shiftState: "NOT_STARTED",
  entradaStamp: null,
  salidaStamp: null,
  entradaTime: 0,
  salidaTime: 0,
  breakTime: 0,
  lunchTime: 0,
  bathTime: 1200,
  overtimeSeconds: 0,
  history: []
};

// 🟢 EL TRUCO MAESTRO: Usamos un Proxy dinámico.
// Si el componente de la UI busca el ID de Keneth David (ej: "3"), de "self" o de cualquier otro,
// siempre le va a retornar un estado limpio "NOT_STARTED" y los botones se encenderán sí o sí.
export const initialEmployeeStatesMock = new Proxy(baseStates, {
  get: (target, prop: string) => {
    if (prop in target) {
      return target[prop];
    }
    // Si buscan un ID que no existe, les da un clon limpio para no romper la app
    return {
      shiftState: "NOT_STARTED",
      entradaStamp: null,
      salidaStamp: null,
      entradaTime: 0,
      salidaTime: 0,
      breakTime: 0,
      lunchTime: 0,
      bathTime: 1200,
      overtimeSeconds: 0,
      history: []
    };
  }
});