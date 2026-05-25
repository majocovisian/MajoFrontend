import { RegistroAsistencia, CalendarDayStatus } from "@/types/asistencia.types";
import { mockEmployeesDashboard, initialEmployeeStatesMock } from "@/mocks/asistencia.mock";

// Mapeo de datos del mock oficial a la interfaz de la tabla
const getRegistrosFromMocks = (): RegistroAsistencia[] => {
  return mockEmployeesDashboard.map(emp => {
    const state = initialEmployeeStatesMock[emp.id] || initialEmployeeStatesMock["self"];
    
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
      id: emp.id === "self" ? 99999 : parseInt(emp.id),
      empleadoId: emp.id === "self" ? 99999 : parseInt(emp.id),
      empleadoNombre: emp.nombre,
      fecha: "2023-10-25", // Fecha quemada para el mock actual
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
  getRegistrosHoy: (): RegistroAsistencia[] => {
    return getRegistrosFromMocks();
  },

  getKpisHoy: (): AsistenciaKpis => {
    const registros = getRegistrosFromMocks();
    const asistieron = registros.filter(r => r.estado !== "ausente").length;
    const tardanzas = registros.filter(r => r.estado === "tarde").length;
    const ausentes = registros.filter(r => r.estado === "ausente").length;
    
    return {
      totalEmpleados: 70, // Este valor podría venir de otro mock de estadísticas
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
