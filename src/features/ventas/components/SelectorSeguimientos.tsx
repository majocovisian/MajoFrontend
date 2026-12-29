"use client";

import { ChevronsUpDown } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useSeguimientos } from "../hooks/useSeguimientos";

export type EstadosElegidos = number[] | null;

const SIN_ESTADO = { id: 0, nombre: "Sin estado", color: "#94a3b8" };

export const aEstados = (ids: number[] | undefined): EstadosElegidos => (ids?.length ? ids : null);

type SelectorSeguimientosProps = {
  value: EstadosElegidos;
  onChange: (value: EstadosElegidos) => void;
  onCerrar?: () => void;
  deshabilitado?: boolean;
};

export function SelectorSeguimientos({ value, onChange, onCerrar, deshabilitado = false }: SelectorSeguimientosProps) {
  const opciones = [SIN_ESTADO, ...useSeguimientos()];
  const marcadas = opciones.filter((o) => value === null || value.includes(o.id));
  const resumen =
    value === null
      ? "Todos los estados"
      : marcadas.length === 0
        ? "Ningún estado"
        : marcadas.length === 1
          ? marcadas[0].nombre
          : `${marcadas.length} estados`;

  const alternar = (id: number) => {
    const actuales = marcadas.map((o) => o.id);
    const nuevas = actuales.includes(id) ? actuales.filter((a) => a !== id) : [...actuales, id];
    onChange(opciones.every((o) => nuevas.includes(o.id)) ? null : nuevas);
  };

  const fila = "flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-bold text-slate-900 hover:bg-slate-50 dark:text-white dark:hover:bg-slate-800";

  return (
    <Popover modal onOpenChange={(abierto) => !abierto && onCerrar?.()}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={deshabilitado}
          aria-label={`Estados permitidos: ${resumen}`}
          className="flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 text-left text-xs font-bold text-slate-900 shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#0061bd] disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
        >
          <span className="truncate">{resumen}</span>
          <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="max-h-72 w-(--radix-popover-trigger-width) min-w-60 gap-0 overflow-y-auto overscroll-contain rounded-xl border-slate-200 p-1 shadow-xl dark:border-slate-700"
      >
        <label className={`${fila} border-b border-slate-100 dark:border-slate-800`}>
          <Checkbox checked={value === null} onCheckedChange={() => onChange(value === null ? [] : null)} />
          Todos los estados
        </label>
        {opciones.map((o) => (
          <label key={o.id} className={fila}>
            <Checkbox checked={value === null || value.includes(o.id)} onCheckedChange={() => alternar(o.id)} />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: o.color }} />
            <span className="truncate">{o.nombre}</span>
          </label>
        ))}
      </PopoverContent>
    </Popover>
  );
}
