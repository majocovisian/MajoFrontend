"use client";

import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { AsesorBase } from "../types/bases.types";

type AsesorSelectProps = {
  value: AsesorBase | null;
  opciones: AsesorBase[];
  onChange: (asesor: AsesorBase) => void;
};

export function CargoAsesor({ cargo, className }: { cargo: string; className?: string }) {
  const vodafone = cargo.toLowerCase().includes("vodafone");
  return (
    <span
      className={cn(
        "inline-flex w-fit rounded px-1.5 py-px text-[9px] font-black uppercase tracking-wide",
        vodafone
          ? "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300"
          : "bg-[#004a99]/10 text-[#004a99] dark:bg-blue-300/15 dark:text-blue-200",
        className,
      )}
    >
      {cargo}
    </span>
  );
}

export function AsesorSelect({ value, opciones, onChange }: AsesorSelectProps) {
  const [abierto, setAbierto] = useState(false);

  return (
    <Popover open={abierto} onOpenChange={setAbierto} modal>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border bg-white px-3 py-1.5 text-left shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:bg-slate-900 dark:hover:bg-slate-800",
            value ? "border-[#004a99] dark:border-blue-300/60" : "border-slate-200 dark:border-slate-700",
          )}
        >
          {value ? (
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-xs font-bold text-slate-900 dark:text-white">{value.nombre}</span>
              <CargoAsesor cargo={value.cargo} />
              <EtiquetaVendedorVodafone id={value.id} />
            </span>
          ) : (
            <span className="text-xs font-semibold text-slate-400">Seleccionar asesor...</span>
          )}
          <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) min-w-72 rounded-xl border-slate-200 p-0 shadow-xl dark:border-slate-700"
      >
        <Command>
          <CommandInput placeholder="Buscar asesor..." className="h-10 text-xs font-bold" />
          <CommandList className="max-h-72 overflow-y-auto overscroll-contain">
            <CommandEmpty className="py-4 text-center text-xs text-slate-400">No hay asesores disponibles.</CommandEmpty>
            <CommandGroup>
              {opciones.map((asesor) => (
                <CommandItem
                  key={asesor.id}
                  value={`${asesor.nombre} ${asesor.cargo}`}
                  onSelect={() => {
                    onChange(asesor);
                    setAbierto(false);
                  }}
                  className="flex cursor-pointer items-center gap-2 px-3 py-2"
                >
                  <Check
                    className={cn("h-3.5 w-3.5 shrink-0 text-[#0061bd]", value?.id === asesor.id ? "opacity-100" : "opacity-0")}
                  />
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-xs font-bold text-slate-900 dark:text-white">{asesor.nombre}</span>
                    <CargoAsesor cargo={asesor.cargo} />
                    <EtiquetaVendedorVodafone id={asesor.id} />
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
