"use client";

import * as React from "react";
import { Separator } from "@/components/ui/separator";
import { useClock } from "@/hooks/use-clock";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { useAsistencia } from "../hooks/useAsistencia";
import { AsistenciaKpis } from "./AsistenciaKpis";
import { AsistenciaFilters } from "./AsistenciaFilters";
import { AsistenciaTable } from "./AsistenciaTable";

export function AsistenciaContainer() {
  const { formattedTime, formattedDate } = useClock();
  const { role, user } = useLayoutSession();
  const {
    registros,
    kpis,
    searchTerm,
    setSearchTerm,
    clearSearch,
    selectedDate
  } = useAsistencia(role, user.id);

  return (
    <div className="w-full min-h-full p-5 md:p-8 space-y-6 font-inter">
      {/* ── HEADER ── */}
      <header className="flex flex-wrap justify-between items-start gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
            Reporte Diario
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            {role === "supervisor" ? "Reporte diario solo de mi equipo" : "Registro general de asistencia"} — <span className="font-black text-[#0061bd]">Keneth David</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
          <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
        </div>
      </header>

      <Separator className="bg-slate-200" />

      {/* FILTERS */}
      <AsistenciaFilters 
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onClear={clearSearch}
        selectedDate={selectedDate}
      />

      {/* KPIS */}
      <AsistenciaKpis kpis={kpis} />

      {/* TABLE */}
      <AsistenciaTable registros={registros} />
    </div>
  );
}
