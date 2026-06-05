"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { useEstadisticas } from "../hooks/useEstadisticas";
import { EstadisticasFilters } from "./EstadisticasFilters";
import { EstadisticasKpis } from "./EstadisticasKpis";
import { EstadisticasCalendar } from "./EstadisticasCalendar";

export function EstadisticasContainer() {
  const { role } = useLayoutSession();
  const {
    filtros,
    updateFiltro,
    clearFilters,
    showStats,
    setShowStats,
    filteredCalendarData,
    metrics,
    formattedTime,
    formattedDate,
  } = useEstadisticas(role);

  return (
    <div className="w-full min-h-[calc(100vh-1rem)] p-5 md:p-8 flex flex-col gap-5 font-inter text-slate-900 dark:text-white">
      {/* Header */}
      <header className="flex flex-wrap justify-between items-start gap-4 text-left">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
            Estadísticas
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-300 font-medium">
            {role === "supervisor" ? "Estadística e historial de mi equipo" : "Panel de análisis general"} —{" "}
            <span className="font-black text-[#0061bd]">Keneth David</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">
            {formattedTime}
          </p>
          <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mt-1 capitalize">
            {formattedDate}
          </p>
        </div>
      </header>

      <Separator className="bg-slate-200 dark:bg-slate-700" />

      {/* Filtros */}
      <EstadisticasFilters 
        filtros={filtros}
        updateFiltro={updateFiltro}
        onApply={() => setShowStats(true)}
        onClear={clearFilters}
      />

      {/* Empty State */}
      {!showStats && (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
          <Search size={48} className="mb-4 opacity-20" />
          <p className="text-sm font-semibold">
            Aplica un filtro para visualizar las estadísticas del empleado.
          </p>
        </div>
      )}

      {/* Estadísticas */}
      {showStats && (
        <>
          <EstadisticasKpis metrics={metrics} />
          <EstadisticasCalendar filtros={filtros} data={filteredCalendarData} />
        </>
      )}
    </div>
  );
}
