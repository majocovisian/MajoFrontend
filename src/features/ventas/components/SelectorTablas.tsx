"use client";

import { Eye, UsersRound, type LucideIcon } from "lucide-react";
import { textoSobre } from "@/features/bases/lib/coloresEstado";
import { cn } from "@/lib/utils";
import { CLASE_BOTON_TARJETA } from "./BotonCompartidos";

export type OpcionTabla = {
  id: number;
  nombre: string;
  color: string;
  detalle?: string;
  icono?: LucideIcon;
};

export type GrupoTablas = { titulo: string; tablas: OpcionTabla[] };

type SelectorTablasProps = {
  grupos: GrupoTablas[];
  activa: number;
  onElegir: (id: number) => void;
};

export function SelectorTablas({ grupos, activa, onElegir }: SelectorTablasProps) {
  const conTablas = grupos.filter((g) => g.tablas.length > 0);

  return (
    <nav aria-label="Tablas" className="flex flex-wrap items-end gap-x-6 gap-y-3">
      {conTablas.map((grupo) => (
        <div key={grupo.titulo} className="max-w-full">
          {conTablas.length > 1 && (
            <p className="mb-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {grupo.titulo}
            </p>
          )}
          <div
            className={cn(
              "flex gap-2 overflow-x-auto",
              !grupo.tablas.every((t) => t.icono) && "rounded-xl bg-slate-200/60 p-1 dark:bg-slate-800",
            )}
          >
            {grupo.tablas.map((t) => t.icono ? (
              <button
                key={t.id}
                type="button"
                onClick={() => onElegir(t.id)}
                aria-pressed={t.id === activa}
                className={cn(CLASE_BOTON_TARJETA, "shrink-0", t.id === activa && "border-[#004a99] text-[#004a99] dark:border-blue-300 dark:text-blue-200")}
              >
                <t.icono size={15} />
                {t.nombre}
              </button>
            ) : (
              <button
                key={t.id}
                type="button"
                onClick={() => onElegir(t.id)}
                aria-pressed={t.id === activa}
                className={cn(
                  "h-9 shrink-0 rounded-lg px-5 text-xs font-black uppercase shadow-sm transition-shadow",
                  t.id === activa ? "ring-2 ring-[#004a99] ring-offset-2 dark:ring-white dark:ring-offset-slate-900" : "hover:ring-2 hover:ring-slate-400",
                )}
                style={{ backgroundColor: t.color, color: textoSobre(t.color) }}
              >
                {t.nombre}
              </button>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

export function AvisoCompartida({ propietario, soloLectura }: { propietario: string; soloLectura: boolean }) {
  return (
    <p role="status" className="flex flex-wrap items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
      {soloLectura ? <Eye size={14} /> : <UsersRound size={14} />}
      Estás en la tabla de <b>{propietario}</b> · {soloLectura ? "solo puedes verla" : "puedes editarla"}
    </p>
  );
}
