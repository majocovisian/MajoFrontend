"use client";
import * as React from "react";
import { BarChart3, Search } from "lucide-react";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { useSession } from "@/features/auth/hooks/useSession";
import { useEquipos } from "@/features/equipos/hooks/useEquipos";
import { useEstadisticas } from "../hooks/useEstadisticas";
import { EstadisticasFilters } from "./EstadisticasFilters";
import { EstadisticasKpis } from "./EstadisticasKpis";
import { EstadisticasCalendar } from "./EstadisticasCalendar";

export function EstadisticasContainer() {
  const { role } = useLayoutSession();
  const { getUser } = useSession();

  const currentUser = getUser();
  const supervisorId = currentUser?.id ? String(currentUser.id) : null;

  const { empleadosPool, gruposFusionados, equipos } = useEquipos();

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
    filtrosAplicados,
  } = useEstadisticas(role);

  const empleadosVisibles = React.useMemo(() => {
    if (role === "admin") return empleados;

    if (role === "supervisor" && supervisorId) {
      let idsVisibles: number[] = [];

      const miGrupo = gruposFusionados.find((g) =>
        g.supervisoresIds?.includes(supervisorId),
      );

      if (miGrupo) {
        idsVisibles = miGrupo.empleadosIds || [];
      } else {
        const miEquipo = equipos.find(
          (eq) =>
            String(eq.supervisor?.id) === supervisorId &&
            eq.estado === "Activo",
        );

        if (miEquipo) {
          idsVisibles = miEquipo.miembros?.map((m) => m.id) || [];
        }
      }

      const idsVisiblesSet = new Set(idsVisibles.map((id) => String(id)));
      const deBackend = empleados.filter((emp) =>
        idsVisiblesSet.has(String(emp.id_empleado)),
      );

      if (deBackend.length > 0) return deBackend;

      return empleadosPool
        .filter((emp) => idsVisibles.includes(emp.id))
        .map((emp) => {
          const partesNombre = emp.nombre.split(" ");
          const nombres = partesNombre[0] || "";
          const apellidos = partesNombre.slice(1).join(" ") || "";

          return {
            id_empleado: String(emp.id),
            nombres: nombres,
            apellidos: apellidos,
            tipo_empleado: (emp as any).tipo_empleado || (emp as any).cargo || (emp as any).role || null,
            usuario: { estado: emp.estado?.toLowerCase() || "activo" },
          };
        });
    }

    return empleados;
  }, [role, supervisorId, gruposFusionados, equipos, empleadosPool, empleados]);

  return (
    <div className="relative h-auto w-full animate-in fade-in flex flex-col gap-6 bg-transparent p-4 font-inter text-slate-900 duration-500 dark:text-white md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <BarChart3 size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
              Análisis de datos
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
              Estadísticas
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">
              {role === "supervisor"
                ? "Estadística e historial de mi equipo"
                : "Panel de análisis general"}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p
            suppressHydrationWarning
            className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white"
          >
            {formattedTime}
          </p>
          <p
            suppressHydrationWarning
            className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300"
          >
            {formattedDate}
          </p>
        </div>
      </header>

      <EstadisticasFilters
        filtros={filtros}
        updateFiltro={updateFiltro}
        onApply={applyFilters}
        onClear={clearFilters}
        loading={loading}
        empleados={empleadosVisibles}
        filtroEstado={filtroEstado}
        onEstadoChange={setFiltroEstado}
        role={role}
      />

      {!showStats && (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-3xl">
          <Search size={48} className="mb-4 opacity-20" />
          <p className="text-sm font-semibold">
            Aplica un filtro para visualizar las estadísticas del empleado.
          </p>
        </div>
      )}

      {showStats && (
        <>
          <EstadisticasKpis
            metrics={metrics}
            formatMinutesToHHMM={formatMinutesToHHMM}
          />
          <EstadisticasCalendar
            filtros={filtrosAplicados!}
            data={calendarData}
            role={role}
            onRegistroActualizado={applyFilters}
          />
        </>
      )}
    </div>
  );
}