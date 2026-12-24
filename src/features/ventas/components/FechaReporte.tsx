"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";

export const hoyLima = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(new Date());

export function moverDia(fechaISO: string, dias: number) {
  const [anio, mes, dia] = fechaISO.split("-").map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia + dias));
  return fecha.toISOString().slice(0, 10);
}

export function diasDeLaSemana(hoy: string) {
  const desdeLunes = (new Date(hoy).getUTCDay() + 6) % 7;
  const lunes = moverDia(hoy, -desdeLunes);
  return Array.from({ length: Math.min(desdeLunes + 1, 6) }, (_, i) => moverDia(lunes, i));
}

type FechaReporteProps = {
  value: string;
  onChange: (fechaISO: string) => void;
};

const BOTON_DIA =
  "flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700";

export function FechaReporte({ value, onChange }: FechaReporteProps) {
  const hoy = hoyLima();
  const esHoy = value === hoy;

  return (
    <div className="w-[240px] space-y-1.5 text-left">
      <div className="ml-1 flex items-center justify-between">
        <label htmlFor="fecha-reporte" className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
          Fecha de reporte
        </label>
        {esHoy ? (
          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
            Hoy
          </span>
        ) : (
          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
            Histórico
          </span>
        )}
      </div>
      <div className="flex h-10 items-center gap-1">
        <button type="button" onClick={() => onChange(moverDia(value, -1))} title="Día anterior" className={BOTON_DIA}>
          <ChevronLeft size={16} />
        </button>
        <Input
          id="fecha-reporte"
          type="date"
          value={value}
          max={hoy}
          onChange={(e) => e.target.value && onChange(e.target.value > hoy ? hoy : e.target.value)}
          className="h-10 w-full cursor-pointer rounded-xl border-slate-200 bg-white px-3 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
        <button
          type="button"
          onClick={() => onChange(moverDia(value, 1))}
          disabled={esHoy || value > hoy}
          title="Día siguiente"
          className={BOTON_DIA}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
