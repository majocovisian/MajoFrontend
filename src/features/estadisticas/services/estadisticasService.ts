import { dataCalendarioMock } from "@/mocks/estadisticas.mock";
import { EstadisticaFiltros, MetricCardData, CalendarData } from "@/types/estadisticas.types";

export type { EstadisticaFiltros, MetricCardData };

export const estadisticasService = {
  getCalendarData: (filtros: EstadisticaFiltros) => {
    return (dataCalendarioMock as CalendarData[]).filter((item: CalendarData) => {
      return (
        item.mes === filtros.mes &&
        item.anio === filtros.anio &&
        (!filtros.tipoEmpleado || item.tipoEmpleado === filtros.tipoEmpleado) &&
        (!filtros.cargo || item.cargo === filtros.cargo) &&
        (!filtros.area || item.area === filtros.area) &&
        (!filtros.empleado || item.empleado === filtros.empleado) &&
        (!filtros.dia || String(item.dia) === filtros.dia)
      );
    });
  },

  getMetrics: () => {
    // En un caso real, esto vendría del backend calculado. 
    // Aquí devolvemos datos fijos para el mock.
    return [
      { t: "ASISTENCIAS", v: "20" },
      { t: "TARDANZAS", v: "1" },
      { t: "FALTAS", v: "3" },
      { t: "T. TARDANZA", v: "01:05" },
      { t: "T. BAÑO", v: "2:44" },
    ];
  }
};
