"use client";

import { Check } from "lucide-react";
import { textoSobre } from "@/features/bases/lib/coloresEstado";
import { cn } from "@/lib/utils";

export const PALETA = [
  "#22C55E", "#EF4444", "#38BDF8", "#A78BFA", "#F59E0B", "#F472B6", "#FDE047", "#14B8A6",
  "#6366F1", "#F97316", "#84CC16", "#0EA5E9", "#E11D48", "#64748B", "#8B5CF6", "#10B981",
];

export const PATRON_COLOR = /^#[0-9A-Fa-f]{6}$/;

export function SelectorColor({ color, onChange }: { color: string; onChange: (color: string) => void }) {
  const colorValido = PATRON_COLOR.test(color);

  return (
    <div>
      <span className="mb-1.5 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Color</span>
      <div className="grid grid-cols-8 gap-2">
        {PALETA.map((opcion) => (
          <button
            key={opcion}
            type="button"
            onClick={() => onChange(opcion)}
            aria-label={`Color ${opcion}`}
            aria-pressed={color.toUpperCase() === opcion}
            className={cn(
              "flex h-8 items-center justify-center rounded-lg ring-1 ring-black/10 transition-transform hover:scale-105",
              color.toUpperCase() === opcion && "ring-2 ring-[#004a99] ring-offset-2 dark:ring-blue-300 dark:ring-offset-slate-900",
            )}
            style={{ backgroundColor: opcion }}
          >
            {color.toUpperCase() === opcion && <Check size={14} style={{ color: textoSobre(opcion) }} />}
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <input
          type="color"
          value={colorValido ? color : "#CBD5E1"}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          aria-label="Elegir color personalizado"
          className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900"
        />
        <input
          value={color}
          onChange={(e) => onChange(e.target.value.trim().toUpperCase())}
          maxLength={7}
          aria-label="Código de color"
          className={cn(
            "h-10 w-32 rounded-xl border bg-white px-3 font-mono text-xs font-bold uppercase text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:bg-slate-900 dark:text-white",
            colorValido ? "border-slate-200 dark:border-slate-700" : "border-rose-400",
          )}
        />
        {!colorValido && <span className="text-[11px] font-semibold text-rose-600">Usa el formato #RRGGBB</span>}
      </div>
    </div>
  );
}
