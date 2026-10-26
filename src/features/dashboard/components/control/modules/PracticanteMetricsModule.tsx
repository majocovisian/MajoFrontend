// src/features/dashboard/components/control/modules/PracticanteMetricsModule.tsx
"use client";
import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  LogIn,
  LogOut,
  Coffee,
  Utensils,
  Droplets,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePracticanteStats } from "@/features/practicante/hooks/usePracticanteStats";

const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const fmtHM = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

const fmtHora = (iso: string | null): string => {
  if (!iso) return "--:--";
  const m = iso.match(/T(\d{2}):(\d{2})/);
  if (!m) return "--:--";
  const h24 = parseInt(m[1], 10);
  const ampm = h24 >= 12 ? "PM" : "AM";
  const h = h24 % 12 || 12;
  return `${String(h).padStart(2, "0")}:${m[2]} ${ampm}`;
};

const fmtBano = (seg: number): string => {
  const total = Math.max(0, seg);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

export function PracticanteMetricsModule() {
  const { stats, periodo, loading, cambiarMes, puedeRetroceder, puedeAvanzar } =
    usePracticanteStats(true);
  const [diaSel, setDiaSel] = React.useState<any | null>(null);
  const [anio, mes] = periodo.split("-").map(Number);

  const cards = stats?.cards;
  const ausencias = cards?.ausencias ?? cards?.faltas ?? 0;

  // ✅ Cards mensuales alineadas con modelo diario
  const items = [
    {
      label: "Asistencias",
      value: String(cards?.asistencias ?? 0),
      cls: "text-sky-600 dark:text-[#00e5ff]",
    },
    {
      label: "Ausencias",
      value: String(ausencias),
      cls: "text-amber-600 dark:text-amber-400",
    },
    {
      label: "Horas Laboradas",
      value: fmtHM(cards?.horasLaboradasMin ?? 0),
      cls: "text-sky-600 dark:text-[#00e5ff]",
    },
    {
      label: "Horas Debidas",
      value: fmtHM(cards?.horasDebidasMin ?? 0),
      cls:
        (cards?.horasDebidasMin ?? 0) > 0
          ? "text-rose-600 dark:text-rose-400"
          : "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Justificaciones",
      value: String(cards?.justificaciones ?? 0),
      cls: "text-violet-600 dark:text-violet-400",
    },
    {
      label: "Exceso Baño",
      value: fmtHM(cards?.excesoBanoMin ?? 0),
      cls: "text-pink-600 dark:text-pink-400",
    },
    {
      label: "Horas Extra Mes",
      value: fmtHM(cards?.horasDeMasMin ?? 0),
      cls: "text-indigo-600 dark:text-indigo-400",
    },
  ];

  const primerDia = stats?.calendario?.length
    ? new Date(stats.calendario[0].fecha + "T00:00:00Z").getUTCDay()
    : 0;
  const celdas: any[] = [
    ...Array.from({ length: primerDia }, () => null),
    ...(stats?.calendario ?? []),
  ];

  const esAusencia = (e: string) => e === "ausencia" || e === "falto";
  const esClickeable = (e: string) =>
    e === "asistio" || esAusencia(e) || e === "justificado" || e === "hoy";

  const colorDia = (estado: string) =>
    estado === "asistio"
      ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700/50 hover:ring-2 hover:ring-emerald-400/60 cursor-pointer"
      : esAusencia(estado)
        ? "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700/50 hover:ring-2 hover:ring-amber-400/60 cursor-pointer"
        : estado === "justificado"
          ? "bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 border-violet-300 dark:border-violet-700/50 hover:ring-2 hover:ring-violet-400/60 cursor-pointer"
          : estado === "hoy"
            ? "bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 border-sky-400 dark:border-sky-600 hover:ring-2 hover:ring-sky-400/60 cursor-pointer"
            : "bg-slate-50 dark:bg-[#0b0f19] text-slate-400 dark:text-slate-500 border-slate-200 dark:border-[#243049]";

  const labelEstado = (e: string) =>
    e === "asistio"
      ? "ASISTIÓ"
      : esAusencia(e)
        ? "AUSENCIA"
        : e === "justificado"
          ? "JUSTIFICADO"
          : e === "hoy"
            ? "HOY"
            : e.toUpperCase();

  return (
    <section className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-5 shadow-lg text-slate-900 dark:text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] flex items-center gap-1.5">
          <CalendarDays size={14} /> Mi historial de prácticas (mensual)
        </h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => cambiarMes(-1)}
            disabled={!puedeRetroceder}
            className="rounded-full border border-slate-200 dark:border-white/10 p-1.5 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent"
          >
            <ChevronLeft size={14} />
          </button>
          <span className="text-xs font-black uppercase w-36 text-center">
            {MESES[mes - 1]} {anio}
          </span>
          <button
            type="button"
            onClick={() => cambiarMes(1)}
            disabled={!puedeAvanzar}
            className="rounded-full border border-slate-200 dark:border-white/10 p-1.5 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* CARDS MENSUALES */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mt-4">
        {items.map((it) => (
          <div
            key={it.label}
            className="bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] rounded-lg p-3 text-center"
          >
            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
              {it.label}
            </p>
            <p
              className={cn(
                "mt-1 text-lg font-black font-mono tabular-nums",
                it.cls,
              )}
            >
              {it.value}
            </p>
          </div>
        ))}
      </div>

      {/* CALENDARIO */}
      <div className="mt-5">
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((d) => (
            <p
              key={d}
              className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500"
            >
              {d}
            </p>
          ))}
          {celdas.map((c: any, i: number) =>
            c === null ? (
              <div key={`v-${i}`} />
            ) : (
              <div
                key={c.fecha}
                onClick={() => esClickeable(c.estado) && setDiaSel(c)}
                className={cn(
                  "h-12 rounded-lg border flex flex-col items-center justify-center",
                  colorDia(c.estado),
                )}
              >
                <span className="text-sm font-black">
                  {Number(c.fecha.slice(8))}
                </span>
                <span className="text-[8px] font-bold uppercase">
                  {c.estado === "asistio"
                    ? fmtHM(c.minutos)
                    : esAusencia(c.estado)
                      ? "Ausencia"
                      : c.estado === "hoy"
                        ? "Hoy"
                        : c.estado === "justificado"
                          ? "Justif."
                          : ""}
                </span>
              </div>
            ),
          )}
        </div>
        <div className="flex flex-wrap gap-3 mt-3 text-[9px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          <span className="flex items-center gap-1">
            <i className="h-2.5 w-2.5 rounded bg-emerald-300 dark:bg-emerald-700" />{" "}
            Asistió
          </span>
          <span className="flex items-center gap-1">
            <i className="h-2.5 w-2.5 rounded bg-amber-300 dark:bg-amber-700" />{" "}
            Ausencia
          </span>
          <span className="flex items-center gap-1">
            <i className="h-2.5 w-2.5 rounded bg-violet-300 dark:bg-violet-700" />{" "}
            Justificado
          </span>
          <span className="flex items-center gap-1">
            <i className="h-2.5 w-2.5 rounded bg-sky-300 dark:bg-sky-700" /> Hoy
          </span>
        </div>
      </div>
      {loading && (
        <p className="mt-3 text-[10px] font-bold text-slate-400 animate-pulse">
          Cargando historial…
        </p>
      )}

      {/* MODAL DEL DÍA - Alineado con modelo por horas */}
      <Dialog open={!!diaSel} onOpenChange={(v) => !v && setDiaSel(null)}>
        <DialogContent className="sm:max-w-sm p-6 rounded-2xl border-none shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tight text-center">
              {diaSel?.fecha
                ? new Date(diaSel.fecha + "T00:00:00Z").toLocaleDateString(
                    "es-PE",
                    {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    },
                  )
                : ""}
            </DialogTitle>
          </DialogHeader>
          {diaSel && (
            <div className="mt-2 space-y-3">
              <div className="flex justify-between items-center rounded-lg border border-slate-200 dark:border-white/10 px-4 py-2.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Estado
                </span>
                <span
                  className={cn(
                    "text-xs font-black uppercase",
                    diaSel.estado === "asistio"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : esAusencia(diaSel.estado)
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-violet-600 dark:text-violet-400",
                  )}
                >
                  {labelEstado(diaSel.estado)}
                </span>
              </div>
              <div className="flex justify-between items-center rounded-lg border border-slate-200 dark:border-white/10 px-4 py-2.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Horas del día
                </span>
                <span className="text-sm font-black font-mono tabular-nums text-sky-600 dark:text-[#00e5ff]">
                  {fmtHM(diaSel.minutos ?? 0)}
                </span>
              </div>

              {diaSel.entrada && (
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { label: "Hora de entrada", icon: <LogIn size={14} className="text-emerald-500" />, valor: fmtHora(diaSel.entrada) },
                    { label: "Inicio de break", icon: <Coffee size={14} className="text-amber-500" />, valor: fmtHora(diaSel.inicioBreak) },
                    { label: "Fin de break", icon: <Coffee size={14} className="text-amber-400" />, valor: fmtHora(diaSel.finBreak) },
                    { label: "Inicio de almuerzo", icon: <Utensils size={14} className="text-orange-500" />, valor: fmtHora(diaSel.inicioAlmuerzo) },
                    { label: "Fin de almuerzo", icon: <Utensils size={14} className="text-orange-400" />, valor: fmtHora(diaSel.finAlmuerzo) },
                    { label: "Hora de salida", icon: <LogOut size={14} className="text-rose-500" />, valor: fmtHora(diaSel.salida) },
                    { label: "Tiempo de baño", icon: <Droplets size={14} className="text-sky-500" />, valor: fmtBano(diaSel.tiempoBanoSeg ?? 0) },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex justify-between items-center rounded-lg border border-slate-200 dark:border-white/10 px-3 py-2"
                    >
                      <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        {row.icon}
                        {row.label}
                      </span>
                      <span className="text-xs font-black font-mono tabular-nums text-slate-700 dark:text-slate-200">
                        {row.valor}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {diaSel.estado === "asistio" && (
                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 text-center">
                  Este día aportó {fmtHM(diaSel.minutos ?? 0)} a tu cuota
                  mensual
                </p>
              )}

              {esAusencia(diaSel.estado) && (
                <p className="text-[11px] font-bold text-amber-600 dark:text-amber-400 text-center">
                  Día sin registros. No afecta tu cuota si está justificado.
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
