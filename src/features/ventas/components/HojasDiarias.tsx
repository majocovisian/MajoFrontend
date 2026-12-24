"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { diasDeLaSemana, hoyLima } from "./FechaReporte";

type HojasDiariasProps = {
  activa: string;
  onCambiar: (fecha: string) => void;
  conTodas?: boolean;
};

const etiqueta = (fecha: string) => fecha.split("-").slice(1).reverse().join("/");

export function HojasDiarias({ activa, onCambiar, conTodas = false }: HojasDiariasProps) {
  const [hoy, setHoy] = useState(hoyLima);

  useEffect(() => {
    const intervalo = setInterval(() => setHoy(hoyLima()), 60_000);
    return () => clearInterval(intervalo);
  }, []);

  useEffect(() => {
    const dias = diasDeLaSemana(hoy);
    if (activa && !dias.includes(activa)) onCambiar(dias[dias.length - 1]);
  }, [hoy, activa, onCambiar]);

  const hojas = [
    ...(conTodas ? [{ fecha: "", texto: "Todas" }] : []),
    ...diasDeLaSemana(hoy).map((fecha) => ({ fecha, texto: etiqueta(fecha) })),
  ];

  return (
    <nav
      aria-label="Hojas diarias"
      className="flex overflow-x-auto rounded-md border border-slate-200 bg-slate-50 px-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      {hojas.map(({ fecha, texto }) => (
        <button
          key={fecha}
          type="button"
          onClick={() => onCambiar(fecha)}
          aria-pressed={fecha === activa}
          className={cn(
            "h-10 shrink-0 border-b-2 px-4 text-xs font-bold tabular-nums transition-colors",
            fecha === activa
              ? "border-[#004a99] bg-[#004a99]/10 text-[#004a99] dark:border-blue-300 dark:bg-blue-300/10 dark:text-blue-200"
              : "border-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
          )}
        >
          {texto}
          {fecha === hoy && <span className="ml-1.5 text-[9px] font-black uppercase text-emerald-600 dark:text-emerald-400">Hoy</span>}
        </button>
      ))}
    </nav>
  );
}
