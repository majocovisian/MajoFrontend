import { dataCalendarioMock } from "@/mocks/estadisticas.mock";
import { EstadisticaFiltros, MetricCardData, CalendarData } from "@/types/estadisticas.types";
import type { UserRole } from "@/types/auth.types";

export type { EstadisticaFiltros, MetricCardData };

export const estadisticasService = {
  getCalendarData: (filtros: EstadisticaFiltros, role: UserRole = "admin") => {
    return (dataCalendarioMock as CalendarData[]).filter((item: CalendarData) => {
      const belongsToSupervisorTeam =
        role !== "supervisor" || ["María López", "Carlos Paredes", "Ana Torres"].includes(String(item.empleado));
      const dateValue = `${item.anio}-${String(item.mes).padStart(2, "0")}-${String(item.dia).padStart(2, "0")}`;
      return (
        belongsToSupervisorTeam &&
        item.mes === filtros.mes &&
        item.anio === filtros.anio &&
        (!filtros.tipoEmpleado || item.tipoEmpleado === filtros.tipoEmpleado) &&
        (!filtros.cargo || item.cargo === filtros.cargo) &&
        (!filtros.area || item.area === filtros.area) &&
        (!filtros.empleado || item.empleado === filtros.empleado) &&
        (!filtros.dia || String(item.dia) === filtros.dia) &&
        (!filtros.fechaDesde || dateValue >= filtros.fechaDesde) &&
        (!filtros.fechaHasta || dateValue <= filtros.fechaHasta)
      );
    });
  },

  getMetrics: (role: UserRole = "admin") => {
    // En un caso real, esto vendría del backend calculado. 
    // Aquí devolvemos datos fijos para el mock.
    return [
      { t: role === "supervisor" ? "ASISTENCIAS EQUIPO" : "ASISTENCIAS", v: role === "supervisor" ? "12" : "20" },
      { t: "TARDANZAS", v: role === "supervisor" ? "1" : "1" },
      { t: "FALTAS", v: role === "supervisor" ? "2" : "3" },
      { t: "T. TARDANZA", v: "01:05" },
      { t: "T. BAÑO", v: "2:44" },
    ];
  }
};
