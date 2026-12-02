"use client";
import * as React from "react";
import { useClock } from "@/hooks/use-clock";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { useAsistenciaReporte } from "../hooks/useAsistenciaReporte";
import { AsistenciaKpis } from "./AsistenciaKpis";
import { AsistenciaFilters } from "./AsistenciaFilters";
import { AsistenciaTable } from "./AsistenciaTable";
import { PracticantesTable } from "./PracticantesTable";
import { GraduationCap, History, Users } from "lucide-react";
import { HistorialCambiosHorarioDialog } from "@/features/historial-horario/components/HistorialCambiosHorarioDialog";
import type { FiltroEstado, TipoUsuario } from "@/types/asistencia.types";

export function AsistenciaContainer() {
  const { formattedTime, formattedDate } = useClock();
  const { role } = useLayoutSession();

  const [tipoUsuario, setTipoUsuario] = React.useState<TipoUsuario>(
    role?.toLowerCase().includes("practicante") ? "practicante" : "empleado",
  );

  const [estadoFiltro, setEstadoFiltro] = React.useState<FiltroEstado>("todos");
  const [historialAbierto, setHistorialAbierto] = React.useState(false);

  const {
    registros,
    empleados,
    kpis,
    searchTerm,
    setSearchTerm,
    clearSearch,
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
  } = useAsistenciaReporte(tipoUsuario);

  const registrosFiltrados = React.useMemo(
    () =>
      tipoUsuario === "empleado" && estadoFiltro !== "todos"
        ? registros.filter((r) => r.estado === estadoFiltro)
        : registros,
    [registros, estadoFiltro, tipoUsuario],
  );

  return (
    <div className="w-full min-h-full p-5 md:p-8 space-y-6 font-inter">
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
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
              Reporte Diario
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">
              {role === "supervisor"
                ? "Reporte diario solo de mi equipo"
                : tipoUsuario === "practicante"
                  ? "Seguimiento de horas acumuladas"
                  : "Registro general de asistencia"}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white">
            {formattedTime}
          </p>
          <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
            {formattedDate}
          </p>
        </div>
      </header>

      <AsistenciaFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onClear={clearSearch}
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
        estadoFiltro={estadoFiltro}
        onEstadoFiltroChange={setEstadoFiltro}
      />

      <AsistenciaKpis kpis={kpis} tipoUsuario={tipoUsuario} />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setHistorialAbierto(true)}
          className="flex items-center gap-2 rounded-lg bg-[#004a99] px-3.5 py-2 text-xs font-bold uppercase tracking-wide text-white shadow-sm transition-colors hover:bg-[#0061bd]"
        >
          <History size={15} /> Cambios de horario del día
        </button>
      </div>

      <HistorialCambiosHorarioDialog
        open={historialAbierto}
        onOpenChange={setHistorialAbierto}
        titulo="Cambios de horario del día"
        descripcion={`Horarios modificados que afectan el ${selectedFechaISO.split("-").reverse().join("/")}, con quién y cuándo los cambió`}
        filtros={{ fecha: selectedFechaISO }}
      />

      {tipoUsuario === "practicante" ? (
        <PracticantesTable registros={registros} loading={loading} />
      ) : (
        <AsistenciaTable
          registros={registrosFiltrados}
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
