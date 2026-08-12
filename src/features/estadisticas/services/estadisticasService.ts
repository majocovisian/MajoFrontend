import { api } from "@/lib/axios";
import type {
  EstadisticaFiltros,
  MetricCardData,
  CalendarDayData,
  UsuarioResumen,
  ResumenPorRutaResponse,
} from "@/types/estadisticas.types";

export type { EstadisticaFiltros, MetricCardData, CalendarDayData };

// Convierte minutos totales a formato HH:MM (una sola linea, tecnico)
const minutosToHHMM = (minutos: number): string => {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

// Desempaqueta el body considerando si el interceptor ya extrajo response.data o no
const extraerBody = <T>(res: any): T => (res?.data ?? res) as T;

export const estadisticasService = {
  // Llama a la API real y devuelve datos transformados listos para el componente y las cards
  getResumen: async (
    filtros: EstadisticaFiltros,
  ): Promise<{
    usuario: UsuarioResumen;
    data: CalendarDayData[];
    metrics: MetricCardData[];
  }> => {
    const { anio, mes, empleadoId } = filtros;
    const res = await api.get(`/api/estadisticas/${anio}/${mes}/${empleadoId}`);
    const { usuario, dias, kpisMensual } =
      extraerBody<ResumenPorRutaResponse>(res);

    // Objeto dias { "YYYY-MM-DD": {...} } a array plano ordenado por dia
    const data: CalendarDayData[] = Object.values(dias)
      .map((d) => ({
        dia: d.dia,
        estado: d.estado,
        registroId: d.registroId,
        minutosTardanza: d.tardanza_minutos,
        entrada: d.entrada,
        inicioBreak: d.inicio_break,
        finBreak: d.fin_break,
        inicioAlmuerzo: d.inicio_almuerzo,
        finAlmuerzo: d.fin_almuerzo,
        salida: d.salida,
      }))
      .sort((a, b) => a.dia - b.dia);

    // KPIs formateados (tiempos en HH:MM)
    const metrics: MetricCardData[] = [
      { t: "ASISTENCIAS", v: String(kpisMensual.asistencias) },
      { t: "PUNTUAL", v: String(kpisMensual.puntual) },
      { t: "TARDANZAS", v: String(kpisMensual.tardanza) },
      { t: "FALTAS", v: String(kpisMensual.falta) },
      { t: "JUSTIFICACIONES", v: String(kpisMensual.justificaciones) },
      { t: "T. TARDANZA", v: minutosToHHMM(kpisMensual.tiempoTardanzaMinutos) },
      { t: "T. BAÑO", v: minutosToHHMM(kpisMensual.tiempoBanoMinutos) },
    ];

    return { usuario, data, metrics };
  },

  // Lista de empleados para el combobox (GET /api/estadisticas/empleados)
  // Lista de empleados para el combobox, filtrada por estado (GET /api/estadisticas/empleados?estado=)
  getEmpleados: async (
    estado: "activo" | "inactivo" | "todos" = "activo",
  ): Promise<
    {
      id_empleado: string;
      nombres: string;
      apellidos: string;
      usuario?: { estado: string };
    }[]
  > => {
    const res = await api.get(`/api/estadisticas/empleados`, {
      params: { estado },
    });
    return extraerBody(res);
  },
};
