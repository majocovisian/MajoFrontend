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
import type { DiaCalendario, ColorCalendario } from "@/types/asistencia.types";

interface MetricsCalendarModuleProps {
  logic: UseAttendanceLogicReturn;
  onDaySelect: (
    info: { day: number; mes: string; anio: string } | null,
  ) => void;
}

const colorClasses: Record<ColorCalendario, string> = {
  verde:
    "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30",
  amarillo:
    "bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/30",
  rojo: "bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/30",
  morado:
    "bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-500/30",
  azul_claro:
    "bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border-sky-200 dark:border-sky-500/30",
  celeste:
    "bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border-sky-200 dark:border-sky-500/30",
  naranja:
    "bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-500/30",
  gris: "bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-600/30",
};

const estadoLabels: Record<string, string> = {
  puntual: "Puntual",
  tardanza: "Tardanza",
  falta: "Falta",
  justificado: "Justificado",
  justificado_pendiente: "Pendiente",
  feriado: "Feriado",
  no_laborable: "Libre",
  libre: "Libre",
  semana_completa: "Completo",
};

const getEstadoLabel = (estado: string): string => {
  const limpio = estado?.trim() ?? "";
  return estadoLabels[limpio] || limpio;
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
    const h = Math.floor(total / 60)
      .toString()
      .padStart(2, "0");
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
      // NUEVO: los minutos de tardanza que pediste
      case "Minutos Tardanza":
        return formatMinutos(estadisticasMensuales.tardanza_minutos);
      default:
        return "--";
    }
  };

  // Lookup por UTC (evita desfase de zona local)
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

  const metricas = [
    {
      t: "Asistencias",
      i: <Users size={20} className="text-emerald-500 dark:text-emerald-400" />,
      bg: "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20",
    },
    {
      t: "Puntualidad",
      i: (
        <CheckCircle2 size={20} className="text-cyan-600 dark:text-cyan-400" />
      ),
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
      i: (
        <HelpCircle
          size={20}
          className="text-purple-600 dark:text-purple-400"
        />
      ),
      bg: "bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch text-slate-900 dark:text-white">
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
                <div
                  className={`p-2.5 rounded-full border ${s.bg} flex-shrink-0 shadow-inner`}
                >
                  {s.i}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </aside>

      <main className="lg:col-span-7 bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl shadow-xl overflow-hidden flex flex-col min-h-[450px]">
        <div className="p-4 border-b border-slate-200 dark:border-[#243049] flex flex-col gap-4 sm:flex-row justify-between items-start sm:items-center bg-white dark:bg-[#151c2c]">
          <div className="space-y-1">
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
          <div className="flex items-center gap-3">
            <button
              onClick={() => setViewingPrevMonth((v) => !v)}
              className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-3 h-9 rounded-lg border transition-all cursor-pointer ${
                viewingPrevMonth
                  ? "bg-amber-500 dark:bg-amber-600 text-white border-amber-600 dark:border-amber-500 shadow-md"
                  : "bg-white dark:bg-[#0b0f19] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#243049] hover:bg-slate-100 dark:hover:bg-[#1a2336]"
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
        </div>
        <div className="grid grid-cols-7 bg-slate-50 dark:bg-[#0b0f19]/70 border-b border-slate-200 dark:border-[#243049] uppercase shrink-0">
          {["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"].map((d) => (
            <div
              key={d}
              className="text-center py-2 text-[9px] font-black text-slate-500 dark:text-slate-400 tracking-widest"
            >
              {d}
            </div>
          ))}
        </div>
        {/* FIX: 42 celdas (6 filas) para no cortar días 30/31 */}
        <div className="grid grid-cols-7 grid-rows-6 divide-x divide-y divide-slate-200 dark:divide-[#243049]/50 bg-white dark:bg-[#151c2c] flex-1">
          {Array.from({ length: 42 }).map((_, index) => {
            const dayNumber = index - firstWeekday + 1;
            const esDiaValido = dayNumber > 0 && dayNumber <= daysInMonth;
            const diaData = getDiaCalendario(dayNumber);
            const isSelectedDay = dia && String(dayNumber) === dia;
            return (
              <div
                key={index}
                onClick={() => {
                  if (esDiaValido)
                    onDaySelect({
                      day: dayNumber,
                      mes: displayedMes,
                      anio: displayedAnio,
                    });
                }}
                className={`p-3 md:p-4 transition-all relative flex flex-col justify-between ${
                  esDiaValido
                    ? "hover:bg-slate-50 dark:hover:bg-[#1a2336] cursor-pointer"
                    : "bg-transparent opacity-20"
                } ${
                  isSelectedDay
                    ? "ring-2 ring-sky-500 dark:ring-[#00e5ff] rounded-lg shadow-lg z-10 bg-slate-50 dark:bg-[#1a2336]"
                    : ""
                }`}
                title={
                  diaData
                    ? `${dayNumber} ${monthLabel} — ${getEstadoLabel(diaData.estado)}`
                    : ""
                }
              >
                <div className="flex justify-between items-start w-full leading-none">
                  <span className="text-[10px] font-black text-slate-400">
                    {esDiaValido ? dayNumber : ""}
                  </span>
                </div>
                <div className="w-full flex flex-col justify-center mt-3 flex-1">
                  {diaData ? (
                    <div
                      className={`text-[8px] sm:text-[9px] font-black rounded-lg text-center py-1.5 mx-auto w-[95%] max-w-[120px] uppercase tracking-widest shadow-md border ${
                        colorClasses[diaData.color]
                      }`}
                    >
                      {getEstadoLabel(diaData.estado)}
                    </div>
                  ) : esDiaValido ? (
                    <span className="text-[8px] font-black text-slate-300 dark:text-slate-500 uppercase tracking-wider text-center block">
                      --
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
