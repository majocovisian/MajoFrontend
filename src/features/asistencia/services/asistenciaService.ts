import { RegistroAsistencia, CalendarDayStatus } from "@/types/asistencia.types";
import { initialEmployeeStatesMock } from "@/mocks/asistencia.mock";
import { initialEmployeesData } from "@/mocks/empleados.mock";
import type { UserRole } from "@/types/auth.types";

// Mapeo de datos del mock oficial a la interfaz de la tabla
const getRegistrosFromMocks = (role: UserRole = "admin", userId?: number): RegistroAsistencia[] => {
  const currentUser = initialEmployeesData.find((employee) => employee.id === userId);
  const employees = initialEmployeesData
    .filter((employee) => employee.type === "Empleado" || employee.type === "Supervisor")
    .filter((employee) => {
      if (role === "admin") return true;
      if (role === "supervisor") {
        return employee.supervisorId === userId || employee.id === userId;
      }
      return employee.id === currentUser?.id;
    });

  return employees.map(emp => {
    const state = initialEmployeeStatesMock[String(emp.id)] ?? initialEmployeeStatesMock["1"];
    
    // Lógica simple de estado para el mock
    let estado: CalendarDayStatus = "none";
    if (state.entradaStamp) {
      // Si entró después de las 08:05 AM lo marcamos como tarde (ejemplo simple)
      const hour = parseInt(state.entradaStamp.split(":")[0]);
      const mins = parseInt(state.entradaStamp.split(":")[1].split(" ")[0]);
      if (hour > 8 || (hour === 8 && mins > 5)) {
        estado = "tarde";
      } else {
        estado = "presente";
      }
    } else if (state.shiftState === 'NOT_STARTED') {
      estado = "ausente";
    }

    return {
      id: emp.id,
      empleadoId: emp.id,
      empleadoNombre: `${emp.name} ${emp.apellidos ?? ""}`.trim(),
      cargo: emp.role,
      area: emp.area,
      equipoId: emp.equipoId,
      supervisorId: emp.supervisorId,
      fecha: new Date().toISOString().slice(0, 10),
      estado,
      horaEntrada: state.entradaStamp || "--:--",
      horaSalida: state.salidaStamp || "--:--"
    };
  });
};

export interface AsistenciaKpis {
  totalEmpleados: number;
  asistieron: number;
  puntuales: number;
  tardanzas: number;
  ausentes: number;
}

export const asistenciaService = {
  getRegistrosHoy: (role: UserRole = "admin", userId?: number): RegistroAsistencia[] => {
    return getRegistrosFromMocks(role, userId);
  },

  getKpisHoy: (role: UserRole = "admin", userId?: number): AsistenciaKpis => {
    const registros = getRegistrosFromMocks(role, userId);
    const asistieron = registros.filter(r => r.estado !== "ausente").length;
    const tardanzas = registros.filter(r => r.estado === "tarde").length;
    const ausentes = registros.filter(r => r.estado === "ausente").length;
    
    return {
      totalEmpleados: registros.length,
      asistieron,
      puntuales: asistieron - tardanzas,
      tardanzas,
      ausentes,
    };
  },

  // Simulación de guardado de registro
  marcarAsistencia: async (data: Partial<RegistroAsistencia>) => {
    console.log("Guardando asistencia:", data);
    return { success: true };
  }
};
