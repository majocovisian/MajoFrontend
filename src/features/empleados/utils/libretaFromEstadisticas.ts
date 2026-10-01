import type {
  DiaCalendarioMensual,
  MetricasCalendarioMensual,
} from "@/features/asistencia/services/asistenciaService";
import type {
  CalendarDayData,
  KpisMensual,
} from "@/types/estadisticas.types";

const ESTADO_COLOR: Record<string, { estado: string; color: string }> = {
  puntual: { estado: "puntual", color: "verde" },
  tardanza: { estado: "tardanza", color: "amarillo" },
  falta: { estado: "falta", color: "rojo" },
  justificado: { estado: "justificado", color: "morado" },
  pendiente: { estado: "justificado_pendiente", color: "naranja" },
  feriado: { estado: "feriado", color: "azul_claro" },
  no_laborable: { estado: "no_laborable", color: "gris" },
  libre: { estado: "none", color: "gris" },
};

const dosDig = (n: number) => String(n).padStart(2, "0");

/**
 * Adapta la misma fuente que la tabla de Estadísticas (`/estadisticas/:anio/:mes/:id`)
 * al formato que usa la libreta, para que calendario, métricas y registros coincidan.
 *
 * Regla de pintado (idéntica a EstadisticasCalendar): un día NO laborable según el
 * horario del empleado se pinta verde si en su semana (lunes-domingo) no hubo ninguna
 * falta en días laborables ya vencidos, y rojo si hubo alguna.
 */
export function libretaDesdeEstadisticas(
  anio: number,
  mes: number,
  data: CalendarDayData[],
  kpis: KpisMensual,
): { dias: DiaCalendarioMensual[]; metricas: MetricasCalendarioMensual } {
  const fechaDe = (dia: number) => new Date(Date.UTC(anio, mes - 1, dia));
  const semanaDe = (d: CalendarDayData) => {
    if (d.semanaISO) return String(d.semanaISO);
    const f = fechaDe(d.dia);
    const iso = f.getUTCDay() === 0 ? 7 : f.getUTCDay();
    const lunes = new Date(f.getTime() - (iso - 1) * 86_400_000);
    return `${lunes.getUTCFullYear()}-${dosDig(lunes.getUTCMonth() + 1)}-${dosDig(lunes.getUTCDate())}`;
  };

  const semanasConFalta = new Set<string>();
  for (const d of data) {
    if (d.esLaborable && !d.esFuturo && (d.estado === "falta" || d.estado === "libre"))
      semanasConFalta.add(semanaDe(d));
  }

  const dias: DiaCalendarioMensual[] = data.map((d) => {
    const fecha = fechaDe(d.dia);
    let { estado, color } = ESTADO_COLOR[d.estado] ?? ESTADO_COLOR.libre;
    if (d.esFuturo) {
      estado = "none";
      color = "gris";
    } else if (d.estado === "no_laborable") {
      estado = "no_laborable";
      color = semanasConFalta.has(semanaDe(d)) ? "rojo" : "verde";
    }
    return {
      fecha: fecha.toISOString(),
      diaSemana: fecha.getUTCDay() === 0 ? 7 : fecha.getUTCDay(),
      estado,
      color,
      motivo: d.feriado?.nombre,
      entrada: d.entrada,
      salida: d.salida,
      laborable: d.esLaborable,
      futuro: !!d.esFuturo,
      tardanza: d.estado === "tardanza",
      breakExcedido: (d.exceso_break ?? 0) > 0,
      almuerzoExcedido: (d.exceso_almuerzo ?? 0) > 0,
      inicioBreak: d.inicioBreak,
      finBreak: d.finBreak,
      inicioAlmuerzo: d.inicioAlmuerzo,
      finAlmuerzo: d.finAlmuerzo,
    };
  });

  const total = kpis.puntual + kpis.tardanza + kpis.falta + kpis.justificaciones;
  const pct = (n: number) =>
    total > 0 ? Math.round((n / total) * 1000) / 10 : 0;

  return {
    dias,
    metricas: {
      asistenciaPct: pct(kpis.puntual + kpis.tardanza + kpis.justificaciones),
      tardanzasPct: pct(kpis.tardanza),
      ausenciasPct: pct(kpis.falta),
    },
  };
}
