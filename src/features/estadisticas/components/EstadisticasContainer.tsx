"use client";

import * as React from "react";
import { BarChart3, Search } from "lucide-react";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { useEstadisticas } from "../hooks/useEstadisticas";
import { EstadisticasFilters } from "./EstadisticasFilters";
import { EstadisticasKpis } from "./EstadisticasKpis";
import { EstadisticasCalendar } from "./EstadisticasCalendar";

export function EstadisticasContainer() {
  const { role } = useLayoutSession();

  // Desestructuramos todas las propiedades y funciones del hook actualizado
  const {
    filtros,
    updateFiltro,
    clearFilters,
    applyFilters,
    loading,
    empleados,
    showStats,
    calendarData,
    metrics,
    formatMinutesToHHMM,
    formattedTime,
    formattedDate,
    filtroEstado,
    setFiltroEstado,
  } = useEstadisticas(role);

  return (
    <div className="w-full min-h-[calc(100vh-1rem)] p-5 md:p-8 flex flex-col gap-5 font-inter text-slate-900 dark:text-white">
      {/* ── HEADER ── */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <BarChart3 size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
              Análisis de datos
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl">
              Estadísticas
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500">
              {role === "supervisor"
                ? "Estadística e historial de mi equipo"
                : "Panel de análisis general"}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl">
            {formattedTime}
          </p>
          <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
            {formattedDate}
          </p>
        </div>
      </header>

      {/* Filtros - conectados a la API real, con filtro de estado para admin */}
      <EstadisticasFilters
        filtros={filtros}
        updateFiltro={updateFiltro}
        onApply={applyFilters}
        onClear={clearFilters}
        loading={loading}
        empleados={empleados}
        filtroEstado={filtroEstado}
        onEstadoChange={setFiltroEstado}
        role={role}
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

      {/* Estadísticas - Renderizadas con datos reales de Prisma */}
      {showStats && (
        <>
          <EstadisticasKpis
            metrics={metrics}
            formatMinutesToHHMM={formatMinutesToHHMM}
          />
          <EstadisticasCalendar
            filtros={{
              empleadoId: filtros.empleadoId,
              mes: String(filtros.mes),
              anio: String(filtros.anio),
            }}
            data={calendarData}
            onRegistroActualizado={applyFilters}
          />
        </>
      )}
    </div>
  );
}
