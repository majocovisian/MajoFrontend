// src/features/dashboard/components/control/modules/MetricsCalendarModule.tsx
"use client";
import React from "react";
import {
  Users,
  Clock,
  XCircle,
  CheckCircle2,
  HelpCircle,
  Award,
  Briefcase,
  Timer,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import type { UseAttendanceLogicReturn } from "../hooks/useAttendanceLogic";
import type { DiaCalendario } from "@/types/asistencia.types";

interface MetricsCalendarModuleProps {
  logic: UseAttendanceLogicReturn;
  onDaySelect: (
    info: { day: number; mes: string; anio: string } | null,
  ) => void;
}

// ✅✅ MISMA paleta que EstadisticasCalendar: fondo/borde vía rgba inline
type EstiloEstado = {
  hex: string;
  bgOpacity: number;
  borderOpacity: number;
  text: string;
};

const ESTILOS_ESTADO: Record<string, EstiloEstado> = {
  puntual: {
    hex: "#16a34a",
    bgOpacity: 0.22,
    borderOpacity: 0.5,
    text: "text-green-900 dark:text-green-300",
  },
  semana_completa: {
    hex: "#16a34a",
    bgOpacity: 0.22,
    borderOpacity: 0.5,
    text: "text-green-900 dark:text-green-300",
  },
  tardanza: {
    hex: "#d97706",
    bgOpacity: 0.22,
    borderOpacity: 0.5,
    text: "text-amber-900 dark:text-amber-300",
  },
  falta: {
    hex: "#dc2626",
    bgOpacity: 0.22,
    borderOpacity: 0.5,
    text: "text-red-900 dark:text-red-300",
  },
  justificado: {
    hex: "#9333ea",
    bgOpacity: 0.22,
    borderOpacity: 0.5,
    text: "text-purple-900 dark:text-purple-300",
  },
  justificado_pendiente: {
    hex: "#92400e",
    bgOpacity: 0.22,
    borderOpacity: 0.5,
    text: "text-amber-900 dark:text-amber-300",
  },
  feriado: {
    hex: "#0284c7",
    bgOpacity: 0.22,
    borderOpacity: 0.5,
    text: "text-sky-900 dark:text-sky-300",
  },
  libre: {
    hex: "#64748b",
    bgOpacity: 0.1,
    borderOpacity: 0.3,
    text: "text-slate-600 dark:text-slate-300",
  },
};

const ESTILO_FUTURO: EstiloEstado = {
  hex: "#94a3b8",
  bgOpacity: 0.03,
  borderOpacity: 0.1,
  text: "text-slate-300 dark:text-slate-600",
};

const hexToRgba = (hex: string, opacity: number): string => {
  const s = hex.replace("#", "");
  const r = parseInt(s.substring(0, 2), 16);
  const g = parseInt(s.substring(2, 4), 16);
  const b = parseInt(s.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

const DIAS_SEMANA = [
  "DOMINGO",
  "LUNES",
  "MARTES",
  "MIERCOLES",
  "JUEVES",
  "VIERNES",
  "SABADO",
];

// Semana ISO local (para pintar "no laborable" verde/rojo según la semana)
const semanaISODe = (y: number, m: number, d: number): number => {
  const date = new Date(Date.UTC(y, m - 1, d));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
};

const estadoLabels: Record<string, string> = {
  puntual: "PUNTUAL",
  tardanza: "TARDANZA",
  falta: "FALTA",
  justificado: "JUSTIFICADO",
  justificado_pendiente: "PENDIENTE",
  feriado: "FERIADO",
  no_laborable: "NO LABORABLE",
  libre: "LIBRE",
  semana_completa: "COMPLETO",
};

const getEstadoLabel = (estado: string): string => {
  const limpio = estado?.trim() ?? "";
  return estadoLabels[limpio] || limpio.toUpperCase();
};

export function MetricsCalendarModule({
  logic,
  onDaySelect,
}: MetricsCalendarModuleProps) {
  const {
    timeFilter,
    displayedMes,
    displayedAnio,
    viewingPrevMonth,
    setViewingPrevMonth,
    monthLabel,
    daysInMonth,
    firstWeekday,
    dia,
    estadisticasMensuales,
    calendarioSemanal,
  } = logic;

  const formatMinutos = (min: number | undefined | null): string => {
    const total = min ?? 0;
    const h = Math.floor(total / 60).toString().padStart(2, "0");
    const m = (total % 60).toString().padStart(2, "0");
    return `${h}:${m}`;
  };

  const getMetricsValue = (label: string): string => {
    if (!estadisticasMensuales) return "--";
    switch (label) {
      case "Asistencias":
        return estadisticasMensuales.asistencia_total.toString();
      case "Puntualidad":
        return estadisticasMensuales.puntuales.toString();
      case "Tardanza":
        return estadisticasMensuales.tardanzas.toString();
      case "Faltas":
        return estadisticasMensuales.faltas.toString();
      case "Horas Laborales Mes":
        return formatMinutos(estadisticasMensuales.horas_laborales_minutos);
      case "Horas Extras Mes":
        return formatMinutos(estadisticasMensuales.horas_extras_minutos);
      case "Exceso de Bano":
        return formatMinutos(estadisticasMensuales.exceso_bano_minutos);
      case "Minutos Tardanza":
        return formatMinutos(estadisticasMensuales.tardanza_minutos);
      default:
        return "--";
    }
  };

  const getDiaCalendario = (dayNumber: number): DiaCalendario | undefined => {
    if (!calendarioSemanal) return undefined;
    return calendarioSemanal.find((item) => {
      const fecha = new Date(item.fecha);
      return (
        fecha.getUTCDate() === dayNumber &&
        fecha.getUTCMonth() + 1 === Number(displayedMes) &&
        fecha.getUTCFullYear() === Number(displayedAnio)
      );
    });
  };

  // ✅ "No laborable" verde si la semana está limpia, rojo si hubo falta (igual que Estadísticas)
  const evaluarNoLaborable = (dayNumber: number): EstiloEstado => {
    const week = semanaISODe(Number(displayedAnio), Number(displayedMes), dayNumber);
    const huboFalta = (calendarioSemanal ?? []).some((item) => {
      const f = new Date(item.fecha);
      const y = f.getUTCFullYear();
      const m = f.getUTCMonth() + 1;
      const d = f.getUTCDate();
      return (
        y === Number(displayedAnio) &&
        m === Number(displayedMes) &&
        semanaISODe(y, m, d) === week &&
        item.estado === "falta"
      );
    });
    return huboFalta ? ESTILOS_ESTADO.falta : ESTILOS_ESTADO.puntual;
  };

  const getEstiloDia = (
    diaData: DiaCalendario | undefined,
    esFuturo: boolean,
    dayNumber: number,
  ): EstiloEstado => {
    if (esFuturo) return ESTILO_FUTURO;
    const estado = diaData?.estado ?? "libre";
    if (estado === "no_laborable") return evaluarNoLaborable(dayNumber);
    return ESTILOS_ESTADO[estado] ?? ESTILOS_ESTADO.libre;
  };

  const metricas = [
    {
      t: "Asistencias",
      i: <Users size={20} className="text-emerald-500 dark:text-emerald-400" />,
      bg: "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20",
    },
    {
      t: "Puntualidad",
      i: <CheckCircle2 size={20} className="text-cyan-600 dark:text-cyan-400" />,
      bg: "bg-cyan-50 dark:bg-cyan-500/10 border-cyan-200 dark:border-cyan-500/20",
    },
    {
      t: "Tardanza",
      i: <Clock size={20} className="text-amber-600 dark:text-amber-400" />,
      bg: "bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20",
    },
    {
      t: "Minutos Tardanza",
      i: <Timer size={20} className="text-amber-600 dark:text-amber-400" />,
      bg: "bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20",
    },
    {
      t: "Faltas",
      i: <XCircle size={20} className="text-rose-600 dark:text-rose-400" />,
      bg: "bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20",
    },
    {
      t: "Horas Laborales Mes",
      i: <Briefcase size={20} className="text-sky-600 dark:text-sky-400" />,
      bg: "bg-sky-50 dark:bg-sky-500/10 border-sky-200 dark:border-sky-500/20",
    },
    {
      t: "Horas Extras Mes",
      i: <Clock size={20} className="text-violet-600 dark:text-violet-400" />,
      bg: "bg-violet-50 dark:bg-violet-500/10 border-violet-200 dark:border-violet-500/20",
    },
    {
      t: "Exceso de Bano",
      i: <HelpCircle size={20} className="text-purple-600 dark:text-purple-400" />,
      bg: "bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/20",
    },
  ];

  const hoy = new Date();
  const hoyInicio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch text-slate-900 dark:text-white">
      {/* ✅ MÉTRICAS: sin cambios */}
      <aside className="lg:col-span-5 flex flex-col gap-3">
        <div className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-4 flex items-center justify-between shadow-md">
          <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] flex items-center gap-1.5">
            <Award size={14} /> Metricas de Desempeno
          </h3>
          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 capitalize">
            Filtro: {timeFilter}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
          {metricas.map((s, idx) => (
            <Card
              key={idx}
              className="border border-slate-200 dark:border-[#243049] shadow-md rounded-xl p-4 bg-white dark:bg-[#151c2c] flex flex-col justify-between transition-all duration-300 hover:shadow-xl"
            >
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3 block">
                {s.t}
              </span>
              <div className="flex items-center justify-between w-full">
                <span className="text-2xl xl:text-3xl font-black leading-none tracking-tighter tabular-nums text-sky-600 dark:text-[#00e5ff]">
                  {getMetricsValue(s.t)}
                </span>
                <div className={`p-2.5 rounded-full border ${s.bg} flex-shrink-0 shadow-inner`}>
                  {s.i}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </aside>

      {/* ✅✅ CALENDARIO: diseño de Estadísticas, celdas bajas y números delgados */}
      <main className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col flex-1 min-h-[450px]">
        {/* HEADER */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-sky-600 dark:text-[#00e5ff]">
              Registro Mensual
            </p>
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              {monthLabel} {displayedAnio}
              {viewingPrevMonth && (
                <span className="text-[9px] font-black uppercase tracking-widest bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-700/40 px-2 py-0.5 rounded-full">
                  Mes anterior
                </span>
              )}
            </h2>
          </div>
          <button
            onClick={() => setViewingPrevMonth((v) => !v)}
            className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-3 h-9 rounded-lg border transition-all cursor-pointer ${viewingPrevMonth
                ? "bg-amber-500 dark:bg-amber-600 text-white border-amber-600 dark:border-amber-500 shadow-md"
                : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
              }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
            {viewingPrevMonth ? "Volver al mes actual" : "Mes anterior"}
          </button>
        </div>

        {/* CABECERA DE DÍAS */}
        <div className="grid grid-cols-7 divide-x divide-slate-100 dark:divide-slate-700 bg-slate-100 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700">
          {DIAS_SEMANA.map((d) => (
            <div
              key={d}
              className="py-2 text-center text-[10px] md:text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wide"
            >
              {d}
            </div>
          ))}
        </div>

        {/* GRID: celdas BAJAS (auto-rows-[85px]) */}
        <div className="grid grid-cols-7 auto-rows-[85px] divide-x divide-y divide-slate-100 dark:divide-slate-700 bg-white dark:bg-slate-900 flex-1">
          {Array.from({ length: 42 }).map((_, index) => {
            const dayNumber = index - firstWeekday + 1;
            const esDiaValido = dayNumber > 0 && dayNumber <= daysInMonth;
            const diaData = esDiaValido ? getDiaCalendario(dayNumber) : undefined;
            const isSelectedDay = esDiaValido && dia && String(dayNumber) === dia;
            const esFuturo =
              esDiaValido &&
              !viewingPrevMonth &&
              new Date(Number(displayedAnio), Number(displayedMes) - 1, dayNumber) >
              hoyInicio;

            let cellStyle: React.CSSProperties = {};
            let textColorClass = "text-slate-300 dark:text-slate-700";
            if (esDiaValido) {
              const estilo = getEstiloDia(diaData, esFuturo, dayNumber);
              cellStyle = {
                backgroundColor: hexToRgba(estilo.hex, estilo.bgOpacity),
                boxShadow: `inset 0 0 0 1px ${hexToRgba(estilo.hex, estilo.borderOpacity)}`,
              };
              textColorClass = estilo.text;
            }

            const estadoTexto =
              diaData && !esFuturo ? getEstadoLabel(diaData.estado) : "";

            return (
              <div
                key={index}
                onClick={() =>
                  esDiaValido &&
                  onDaySelect({
                    day: dayNumber,
                    mes: displayedMes,
                    anio: displayedAnio,
                  })
                }
                style={cellStyle}
                title={
                  diaData
                    ? `${dayNumber} ${monthLabel} — ${getEstadoLabel(diaData.estado)}`
                    : ""
                }
                className={`flex flex-col items-center justify-center p-1.5 min-h-16 transition-all ${esDiaValido
                    ? "cursor-pointer hover:brightness-95"
                    : "bg-slate-50/50 dark:bg-slate-950/50"
                  } ${isSelectedDay
                    ? "ring-2 ring-sky-500 dark:ring-[#00e5ff] z-10"
                    : ""
                  }`}
              >
                {/* NÚMERO DELGADO Y COMPACTO */}
                <span
                  className={`text-base md:text-lg font-bold mb-0.5 ${esDiaValido
                      ? "text-black dark:text-white"
                      : "text-slate-300 dark:text-slate-700"
                    }`}
                >
                  {esDiaValido ? dayNumber : ""}
                </span>
                {/* TEXTO DEL ESTADO */}
                {esDiaValido && diaData && !esFuturo && (
                  <span
                    className={`text-[9px] font-bold uppercase tracking-wider opacity-90 text-center ${textColorClass}`}
                  >
                    {estadoTexto}
                  </span>
                )}
                {esDiaValido && esFuturo && (
                  <span className={`text-[9px] font-bold ${textColorClass}`}>—</span>
                )}
                {/* DESCANSO para no laborables */}
                {diaData?.estado === "no_laborable" && !esFuturo && (
                  <span className="text-[8px] font-bold mt-0.5 opacity-75">
                    DESCANSO
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}