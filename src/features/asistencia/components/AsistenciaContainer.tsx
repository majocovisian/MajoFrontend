// src/features/asistencia/components/AsistenciaContainer.tsx
"use client";
import * as React from "react";
import { Separator } from "@/components/ui/separator";
import { useClock } from "@/hooks/use-clock";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import {
  useAsistenciaReporte,
  TipoUsuario,
} from "../hooks/useAsistenciaReporte";
import { AsistenciaKpis } from "./AsistenciaKpis";
import { AsistenciaFilters } from "./AsistenciaFilters";
import { AsistenciaTable } from "./AsistenciaTable";
import { PracticantesTable } from "./PracticantesTable";
import { Calendar, GraduationCap, Users } from "lucide-react";

export function AsistenciaContainer() {
  const { formattedTime, formattedDate } = useClock();
  const { role, user } = useLayoutSession();

  // ✅ Estado local para controlar el toggle (inicia según el rol del usuario)
  const [tipoUsuario, setTipoUsuario] = React.useState<TipoUsuario>(
    role?.toLowerCase().includes("practicante") ? "practicante" : "empleado",
  );

  const {
    registros,
    empleados,
    kpis,
    searchTerm,
    setSearchTerm,
    clearSearch,
    selectedDate,
    selectedFechaISO,
    setSelectedFechaISO,
    isToday,
    canGoBack,
    canGoForward,
    goToPrevDay,
    goToNextDay,
    minFechaISO,
    loading,
    modo,
    setModoReporte,
    fechaReporte,
    tick,
    recargar,
  } = useAsistenciaReporte(role, user?.id, tipoUsuario);

  return (
    <div className="w-full min-h-full p-5 md:p-8 space-y-6 font-inter">
      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            {tipoUsuario === "practicante" ? (
              <GraduationCap size={22} />
            ) : (
              <Users size={22} />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
              Control de{" "}
              {tipoUsuario === "practicante" ? "Prácticas" : "Asistencia"}
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] dark:text-white md:text-3xl">
              Reporte Diario
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
              {role === "supervisor"
                ? "Reporte diario solo de mi equipo"
                : tipoUsuario === "practicante"
                  ? "Seguimiento de horas acumuladas"
                  : "Registro general de asistencia"}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums dark:text-white md:text-3xl">
            {formattedTime}
          </p>
          <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
            {formattedDate}
          </p>
        </div>
      </header>

      <Separator className="bg-slate-200 dark:bg-white/10" />

      {/* ✅ FILTERS: Incluye toggle de tipo de usuario y navegación por fecha */}
      <AsistenciaFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onClear={clearSearch}
        onSearch={recargar}
        selectedDate={selectedDate}
        selectedFechaISO={selectedFechaISO}
        setSelectedFechaISO={setSelectedFechaISO}
        isToday={isToday}
        canGoBack={canGoBack}
        canGoForward={canGoForward}
        goToPrevDay={goToPrevDay}
        goToNextDay={goToNextDay}
        minFechaISO={minFechaISO}
        modo={modo}
        onModoChange={setModoReporte}
        empleados={empleados}
        tipoUsuario={tipoUsuario}
        onTipoChange={setTipoUsuario}
      />

      {/* KPIS */}
      <AsistenciaKpis kpis={kpis} tipoUsuario={tipoUsuario} />

      {/* ✅ TABLA CONDICIONAL */}
      {tipoUsuario === "practicante" ? (
        <PracticantesTable registros={registros} loading={loading} />
      ) : (
        <AsistenciaTable
          registros={registros}
          modo={modo}
          loading={loading}
          fechaReporte={fechaReporte}
          tick={tick}
          canEdit={role === "admin" || role === "supervisor"}
        />
      )}
    </div>
  );
}
