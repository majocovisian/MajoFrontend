"use client";
import * as React from "react";
import { UsersRound, Search, Loader2, Info } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useClock } from "@/hooks/use-clock";
import { useSession } from "@/features/auth/hooks/useSession";
import { equiposService } from "../services/equiposService";
import { useEquiposSocket } from "../hooks/useEquiposSocket";
import { getAvatarUrl, getInitials } from "@/lib/media";
import type { Equipo } from "@/types/equipo.types";

export function SupervisorEquipos() {
  const { getUser } = useSession();
  const { formattedTime, formattedDate } = useClock();
  const [equipo, setEquipo] = React.useState<Equipo | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchTerm, setSearchTerm] = React.useState("");
  const currentUser = getUser();
  const supervisorId = currentUser?.id ? String(currentUser.id) : null;

  const fetchMiEquipo = React.useCallback(
    async (silencioso = false) => {
      if (!supervisorId) return;
      try {
        if (!silencioso) setIsLoading(true);
        const todos = await equiposService.getEquipos();
        const miEquipo = todos.find((eq) => eq.supervisor?.id === supervisorId);
        setEquipo(miEquipo || null);
      } catch (error) {
        console.error("Error cargando equipo del supervisor:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [supervisorId],
  );

  React.useEffect(() => {
    fetchMiEquipo(false);
  }, [fetchMiEquipo]);

  useEquiposSocket(() => {
    fetchMiEquipo(true);
  });

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-[#004a99] dark:text-sky-400" />
          <p className="text-sm font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            Cargando tu equipo...
          </p>
        </div>
      </div>
    );
  }

  if (!supervisorId) {
    return (
      <div className="p-8 text-sm font-medium text-rose-500 dark:text-rose-400">
        Error: No se pudo identificar la sesión del supervisor.
      </div>
    );
  }

  if (!equipo) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
        <UsersRound size={48} className="text-slate-300 dark:text-slate-600" />
        <p className="text-sm font-bold uppercase text-slate-500 dark:text-slate-400">
          No tienes un equipo asignado
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Contacta al administrador para que te asigne un equipo.
        </p>
      </div>
    );
  }

  const miembros = equipo.miembros || [];
  const empleadosFiltrados = miembros.filter((m) =>
    m.nombre.toLowerCase().includes(searchTerm.toLowerCase()),
  );
  const asistencia = equipo.asistencia ?? 0;

  return (
    <div className="relative min-h-screen w-full animate-in fade-in duration-500 space-y-4 bg-slate-50 p-4 font-inter dark:bg-[#0b0f19] md:p-6 xl:p-8">
      <header className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white px-6 py-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-xl bg-[#004a99] text-white shadow-md dark:bg-sky-600">
            <UsersRound size={26} strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#0061bd] dark:text-sky-400">
              Gestión operativa
            </p>
            <h1 className="text-2xl font-black uppercase leading-tight text-[#004a99] dark:text-white md:text-[28px]">
              Mi Equipo: {equipo.nombre}
            </h1>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Supervisor {equipo.supervisor?.nombre || "Sin Asignar"} ·{" "}
              {miembros.length} integrantes
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-6">
          <div className="flex gap-3">
            <MiniKpi label="Empleados" value={miembros.length} />
            <MiniKpi label="Asistencia" value={`${asistencia}%`} />
          </div>
          <div className="text-right">
            <p
              suppressHydrationWarning
              className="text-2xl font-black leading-none tracking-tight tabular-nums text-[#004a99] dark:text-white md:text-[28px]"
            >
              {formattedTime}
            </p>
            <p
              suppressHydrationWarning
              className="mt-1 text-sm font-medium capitalize text-slate-500 dark:text-slate-400"
            >
              {formattedDate}
            </p>
          </div>
        </div>
      </header>

      {equipo.objetivo && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
            Objetivo operativo
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
            {equipo.objetivo}
          </p>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <Input
              type="text"
              placeholder="Buscar empleado por nombre..."
              className="h-10 rounded-lg pl-9 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Mostrando {empleadosFiltrados.length} de {miembros.length}{" "}
            resultados
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
              Asistencia del mes
            </span>
            <span className="text-base font-black text-[#004a99] dark:text-sky-400">
              {asistencia}%
            </span>
          </div>
          <Progress
            value={asistencia}
            className="h-2.5 bg-slate-100 dark:bg-slate-800"
            indicatorClassName="bg-[#004a99] dark:bg-sky-600"
          />
          <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Info size={12} className="mt-0.5 shrink-0" />
            <span>
              Asistencias puntuales vs días laborables esperados en el mes
              actual.
            </span>
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-slate-700 dark:text-slate-200">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-black uppercase tracking-wider text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <tr>
                <th className="px-6 py-4">Empleado</th>
                <th className="px-6 py-4">Tipo de Empleado</th>
                <th className="px-6 py-4 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {empleadosFiltrados.length > 0 ? (
                empleadosFiltrados.map((miembro) => (
                  <tr
                    key={miembro.id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 shrink-0 border border-slate-200 dark:border-slate-700">
                          <AvatarImage
                            src={getAvatarUrl(miembro.avatar) ?? undefined}
                            alt={miembro.nombre}
                          />
                          <AvatarFallback className="bg-[#004a99] text-xs font-black text-white dark:bg-sky-600">
                            {getInitials(miembro.nombre)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {miembro.nombre}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-600 dark:text-slate-300">
                      {miembro.tipoEmpleado || miembro.puesto || "-"}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${
                          miembro.estado === "Activo"
                            ? "border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-300"
                            : "border-slate-500 bg-slate-500/20 text-slate-700 dark:border-slate-400 dark:bg-slate-500/20 dark:text-slate-300"
                        }`}
                      >
                        {miembro.estado}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-10 text-center text-sm text-slate-400 dark:text-slate-500"
                  >
                    {searchTerm
                      ? "No se encontraron empleados con ese nombre."
                      : "No hay empleados asignados a tu equipo."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function MiniKpi({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-center dark:border-slate-700 dark:bg-slate-800">
      <p className="text-lg font-black text-[#004a99] dark:text-sky-400">
        {value}
      </p>
      <p className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
        {label}
      </p>
    </div>
  );
}
