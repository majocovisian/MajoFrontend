"use client";

import { useState, type ReactNode } from "react";
import { Filter, RotateCcw } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { CustomSelect } from "@/features/reportes/components/CustomSelect";
import {
  VENTAS_AGENTES,
  VENTAS_ESTADOS,
  VENTAS_FILTROS_INICIALES,
  VENTAS_SUPERVISORES,
  VENTAS_TIPOS_FECHA,
  type VentasFiltrosState,
} from "../constants/ventas.constants";

const DATE_INPUT_CLASS =
  "flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:scheme-dark";

function CampoFiltro({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">{label}</Label>
      {children}
    </div>
  );
}

const LAYOUTS = {
  conAgentes: { grid: "xl:grid-cols-5", acciones: "sm:col-span-2 lg:col-span-3 xl:col-span-4" },
  sinAgentes: { grid: "xl:grid-cols-4", acciones: "xl:col-span-3" },
};

type VentasFiltrosProps = {
  mostrarAgentes?: boolean;
};

export function VentasFiltros({ mostrarAgentes = true }: VentasFiltrosProps) {
  const layout = mostrarAgentes ? LAYOUTS.conAgentes : LAYOUTS.sinAgentes;
  const [filtros, setFiltros] = useState<VentasFiltrosState>(VENTAS_FILTROS_INICIALES);

  const update = <K extends keyof VentasFiltrosState>(key: K, value: VentasFiltrosState[K]) =>
    setFiltros((prev) => ({ ...prev, [key]: value }));

  const activos = (Object.keys(filtros) as (keyof VentasFiltrosState)[]).filter(
    (key) => filtros[key] !== VENTAS_FILTROS_INICIALES[key],
  ).length;

  return (
    <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3", layout.grid)}>
        <CampoFiltro label="Tipo de fecha">
          <CustomSelect value={filtros.tipoFecha} onChange={(v) => update("tipoFecha", v)} options={VENTAS_TIPOS_FECHA} />
        </CampoFiltro>
        <CampoFiltro label="Fecha inicio">
          <input
            type="date"
            value={filtros.fechaInicio}
            max={filtros.fechaFin || undefined}
            onChange={(e) => update("fechaInicio", e.target.value)}
            className={DATE_INPUT_CLASS}
          />
        </CampoFiltro>
        <CampoFiltro label="Fecha fin">
          <input
            type="date"
            value={filtros.fechaFin}
            min={filtros.fechaInicio || undefined}
            onChange={(e) => update("fechaFin", e.target.value)}
            className={DATE_INPUT_CLASS}
          />
        </CampoFiltro>
        <CampoFiltro label="Supervisor">
          <CustomSelect value={filtros.supervisor} onChange={(v) => update("supervisor", v)} options={VENTAS_SUPERVISORES} />
        </CampoFiltro>
        {mostrarAgentes && (
          <CampoFiltro label="Agentes">
            <CustomSelect value={filtros.agente} onChange={(v) => update("agente", v)} options={VENTAS_AGENTES} />
          </CampoFiltro>
        )}
        <CampoFiltro label="Estado">
          <CustomSelect value={filtros.estado} onChange={(v) => update("estado", v)} options={VENTAS_ESTADOS} />
        </CampoFiltro>
        <div className={cn("flex flex-wrap items-end justify-end gap-2", layout.acciones)}>
          <button
            type="button"
            onClick={() => setFiltros(VENTAS_FILTROS_INICIALES)}
            className="flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-[11px] font-black uppercase text-slate-600 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw size={14} />
            Limpiar
          </button>
          <button
            type="button"
            className="flex h-10 items-center gap-2 rounded-full bg-[#004a99] px-4 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd]"
          >
            <Filter size={14} />
            Filtrar
            {activos > 0 && (
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-black tabular-nums">{activos}</span>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
