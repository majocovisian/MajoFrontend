"use client";

import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { diasDeLaSemana, hoyLima } from "./FechaReporte";

type HojasDiariasProps = {
  activa: string;
  onCambiar: (fecha: string) => void;
  conTodas?: boolean;
  extras?: string[];
};

const SIN_EXTRAS: string[] = [];

const etiqueta = (fecha: string) => fecha.split("-").slice(1).reverse().join("/");

export function HojasDiarias({ activa, onCambiar, conTodas = false, extras = SIN_EXTRAS }: HojasDiariasProps) {
  const [hoy, setHoy] = useState(hoyLima);

  useEffect(() => {
    const intervalo = setInterval(() => setHoy(hoyLima()), 60_000);
    return () => clearInterval(intervalo);
  }, []);

  useEffect(() => {
    const dias = diasDeLaSemana(hoy);
    if (activa && !dias.includes(activa) && !extras.includes(activa)) onCambiar(dias[dias.length - 1]);
  }, [hoy, activa, onCambiar, extras]);

  const semana = diasDeLaSemana(hoy);
  const habilitados = extras.filter((fecha) => !semana.includes(fecha)).sort().reverse();

  const hojas = [
    ...(conTodas ? [{ fecha: "", texto: "Todas", habilitado: false }] : []),
    ...[...semana].reverse().map((fecha) => ({ fecha, texto: etiqueta(fecha), habilitado: false })),
    ...habilitados.map((fecha) => ({ fecha, texto: etiqueta(fecha), habilitado: true })),
  ];

  return (
    <nav
      aria-label="Hojas diarias"
      className="flex overflow-x-auto rounded-md border border-slate-200 bg-slate-50 px-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      {hojas.map(({ fecha, texto, habilitado }) => (
        <button
          key={fecha}
          type="button"
          onClick={() => onCambiar(fecha)}
          aria-pressed={fecha === activa}
          title={habilitado ? `Día habilitado por el administrador: ${fecha.split("-").reverse().join("/")}` : undefined}
          className={cn(
            "h-10 shrink-0 border-b-2 px-4 text-xs font-bold tabular-nums transition-colors",
            fecha === activa
              ? "border-[#004a99] bg-[#004a99]/10 text-[#004a99] dark:border-blue-300 dark:bg-blue-300/10 dark:text-blue-200"
              : "border-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
            habilitado &&
              (fecha === activa
                ? "border-amber-600 bg-amber-500 text-white dark:border-amber-400 dark:bg-amber-500 dark:text-white"
                : "bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-500/20"),
          )}
        >
          {habilitado && <KeyRound size={11} className="mr-1 inline-block align-[-1px]" />}
          {texto}
          {fecha === hoy && <span className="ml-1.5 text-[9px] font-black uppercase text-emerald-600 dark:text-emerald-400">Hoy</span>}
        </button>
      ))}
    </nav>
  );
}
