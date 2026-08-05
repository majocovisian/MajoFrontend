// src/features/equipos/components/SupervisorEquipos.tsx
"use client";

import * as React from "react";
import {
  UsersRound,
  Search,
  Loader2,
  UserRound,
  BarChart3,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useClock } from "@/hooks/use-clock";
import { useSession } from "@/features/auth/hooks/useSession";
import { equiposService } from "../services/equiposService";
import type { Equipo, MiembroEquipoDetalle } from "@/types/equipo.types";

export function SupervisorEquipos() {
  const { getUser } = useSession();
  const { formattedTime, formattedDate } = useClock();

  const [equipo, setEquipo] = React.useState<Equipo | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchTerm, setSearchTerm] = React.useState("");

  const currentUser = getUser();
  const supervisorId = currentUser?.id ? String(currentUser.id) : null;

  React.useEffect(() => {
    async function fetchMiEquipo() {
      if (!supervisorId) return;
      try {
        setIsLoading(true);
        const todos = await equiposService.getEquipos();
        // Buscar el equipo donde este usuario es el supervisor
        const miEquipo = todos.find((eq) => eq.supervisor?.id === supervisorId);
        setEquipo(miEquipo || null);
      } catch (error) {
        console.error("Error cargando equipo del supervisor:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchMiEquipo();
  }, [supervisorId]);

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-[#004a99]" />
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">
            Cargando tu equipo...
          </p>
        </div>
      </div>
    );
  }

  if (!supervisorId) {
    return (
      <div className="p-8 text-sm font-medium text-rose-500">
        Error: No se pudo identificar la sesión del supervisor.
      </div>
    );
  }

  if (!equipo) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
        <UsersRound size={48} className="text-slate-200" />
        <p className="text-sm font-bold text-slate-500 uppercase">
          No tienes un equipo asignado
        </p>
        <p className="text-xs text-slate-400">
          Contacta al administrador para que te asigne un equipo.
        </p>
      </div>
    );
  }

  const miembros = equipo.miembros || [];
  const empleadosFiltrados = miembros.filter((m) =>
    m.nombre.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="relative min-h-screen w-full animate-in fade-in duration-500 space-y-4 bg-slate-50 p-4 font-inter dark:bg-[#0b0f19] md:p-6 xl:p-8">
      {/* HEADER */}
      <header className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white px-6 py-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-xl bg-[#004a99] text-white shadow-sm">
            <UsersRound size={26} strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#0061bd]">
              Gestión operativa
            </p>
            <h1 className="text-2xl font-black uppercase leading-tight text-[#004a99] md:text-[28px]">
              Mi Equipo: {equipo.nombre}
            </h1>
            <p className="text-[13px] font-medium text-slate-500">
              Supervisor {equipo.supervisor?.nombre || "Sin Asignar"} ·{" "}
              {miembros.length} integrantes · {equipo.campania}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-6">
          <div className="flex gap-3">
            <MiniKpi label="Miembros" value={miembros.length} />
            <MiniKpi label="Asistencia" value={`${equipo.asistencia ?? 0}%`} />
          </div>
          <div className="text-right">
            <p
              suppressHydrationWarning
              className="text-2xl font-black leading-none tracking-tight text-[#004a99] tabular-nums md:text-[28px]"
            >
              {formattedTime}
            </p>
            <p
              suppressHydrationWarning
              className="mt-1 text-[13px] font-medium capitalize text-slate-500"
            >
              {formattedDate}
            </p>
          </div>
        </div>
      </header>

      {/* Objetivo */}
      {equipo.objetivo && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            Objetivo operativo
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
            {equipo.objetivo}
          </p>
        </div>
      )}

      {/* Barra de búsqueda */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            placeholder="Buscar integrante por nombre..."
            className="pl-9 rounded-lg"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <p className="text-xs font-medium text-slate-500">
          Mostrando {empleadosFiltrados.length} de {miembros.length} resultados
        </p>
      </div>

      {/* Tabla de miembros */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-slate-600 dark:text-slate-300">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4">Colaborador</th>
                <th className="px-6 py-4">Cargo / Rol</th>
                <th className="px-6 py-4">Campaña</th>
                <th className="px-6 py-4 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {empleadosFiltrados.length > 0 ? (
                empleadosFiltrados.map((miembro) => (
                  <tr
                    key={miembro.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#004a99]/10 text-[#004a99]">
                          <UserRound size={16} />
                        </div>
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                          {miembro.nombre}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                      {miembro.puesto}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {miembro.campania}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Badge className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
                        {miembro.estado}
                      </Badge>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-10 text-center text-slate-400"
                  >
                    {searchTerm
                      ? "No se encontraron miembros con ese nombre."
                      : "No hay miembros asignados a tu equipo."}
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
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-center dark:border-slate-800 dark:bg-slate-950">
      <p className="text-lg font-black text-[#004a99]">{value}</p>
      <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
        {label}
      </p>
    </div>
  );
}
