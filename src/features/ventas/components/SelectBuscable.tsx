"use client";

import { useState, type ReactNode } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export type OpcionBuscable = {
  value: string;
  label: string;
  busqueda?: string;
  icono?: ReactNode;
  detalle?: ReactNode;
};

type SelectBuscableProps = {
  value: string;
  onChange: (value: string) => void;
  opciones: OpcionBuscable[];
  placeholderBusqueda: string;
  vacio?: string;
  deshabilitado?: boolean;
};

export function SelectBuscable({
  value,
  onChange,
  opciones,
  placeholderBusqueda,
  vacio = "Sin resultados.",
  deshabilitado = false,
}: SelectBuscableProps) {
  const [abierto, setAbierto] = useState(false);
  const seleccionada = opciones.find((o) => o.value === value) ?? opciones[0];

  return (
    <Popover open={abierto} onOpenChange={setAbierto} modal>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={deshabilitado}
          className="flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 text-left text-xs font-bold text-slate-900 shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#0061bd] disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
        >
          <span className="flex min-w-0 items-center gap-2">
            {seleccionada?.icono}
            <span className="truncate">{seleccionada?.label ?? "Seleccionar"}</span>
          </span>
          <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) min-w-64 rounded-xl border-slate-200 p-0 shadow-xl dark:border-slate-700"
      >
        <Command>
          <CommandInput placeholder={placeholderBusqueda} className="h-10 text-xs font-bold" />
          <CommandList className="max-h-72 overflow-y-auto overscroll-contain">
            <CommandEmpty className="py-4 text-center text-xs text-slate-400">{vacio}</CommandEmpty>
            <CommandGroup>
              {opciones.map((opcion) => (
                <CommandItem
                  key={opcion.value}
                  value={`${opcion.label} ${opcion.busqueda ?? ""} ${opcion.value}`}
                  onSelect={() => {
                    onChange(opcion.value);
                    setAbierto(false);
                  }}
                  className="flex cursor-pointer items-center gap-2 px-3 py-2"
                >
                  <Check className={cn("h-3.5 w-3.5 shrink-0 text-[#0061bd]", opcion.value === value ? "opacity-100" : "opacity-0")} />
                  {opcion.icono}
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-xs font-bold text-slate-900 dark:text-white">{opcion.label}</span>
                    {opcion.detalle}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
