// src/features/equipos/components/GrupoFusionadoDetailsModal.tsx
"use client";

import { Calendar, Layers, Merge, UserRound, UsersRound } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type {
  GrupoFusionado,
  MiembroEquipoDetalle,
} from "@/types/equipo.types";

interface Props {
  grupo: GrupoFusionado | null;
  empleados: MiembroEquipoDetalle[];
  getOrigenEmpleado: (empleadoId: number) => string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function GrupoFusionadoDetailsModal({
  grupo,
  empleados,
  getOrigenEmpleado,
  isOpen,
  onClose,
}: Props) {
  if (!grupo) return null;

  // ✅ PROTECCIÓN CONTRA ARRAYS UNDEFINED
  const safeEmpleadosIds = grupo.empleadosIds || [];
  const safeEquiposOriginales = grupo.equiposOriginales || [];
  const safeSupervisoresIds = grupo.supervisoresIds || [];

  const empleadosDelGrupo = (empleados || []).filter((emp) =>
    safeEmpleadosIds.includes(emp.id),
  );

  const fechaFormateada = grupo.fechaFusion
    ? new Date(grupo.fechaFusion).toLocaleDateString("es-ES", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Fecha desconocida";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[min(1080px,calc(100vw-2rem))]! max-w-[min(1080px,calc(100vw-2rem))]! overflow-hidden rounded-md p-0 sm:max-w-[min(1080px,calc(100vw-2rem))]!">
        <DialogHeader className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-left dark:border-slate-800 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-[#004a99]">
            <Merge size={20} /> Detalle del grupo fusionado
          </DialogTitle>
          <DialogDescription>
            Equipos fusionados, supervisores y miembros del grupo.
          </DialogDescription>
        </DialogHeader>

        <div className="grid max-h-[76vh] gap-4 overflow-y-auto p-5 lg:grid-cols-[1fr_340px]">
          {/* COLUMNA IZQUIERDA */}
          <section className="space-y-4">
            {/* Header del grupo */}
            <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#0061bd]">
                    <Merge size={12} className="mr-1 inline" /> GRUPO FUSIONADO
                    · {fechaFormateada}
                  </p>
                  <h3 className="mt-1 text-xl font-black uppercase text-slate-900 dark:text-white">
                    {grupo.nombre || "Sin nombre"}
                  </h3>
                </div>
                <Badge className="rounded-md bg-purple-100 px-2 py-1 text-[10px] font-black uppercase text-purple-700">
                  {safeEquiposOriginales.length} equipos
                </Badge>
              </div>
              <p className="mt-4 text-sm font-medium leading-6 text-slate-600 dark:text-slate-300">
                Grupo creado al fusionar {safeEquiposOriginales.length} equipos
                de diferentes supervisores.
              </p>
            </div>

            {/* Grid de información rápida */}
            <div className="grid gap-3 md:grid-cols-3">
              <InfoCard
                icon={UsersRound}
                label="Integrantes"
                value={safeEmpleadosIds.length.toString()}
              />
              <InfoCard
                icon={Layers}
                label="Equipos fusionados"
                value={safeEquiposOriginales.length.toString()}
              />
              <InfoCard
                icon={UserRound}
                label="Supervisores"
                value={safeSupervisoresIds.length.toString()}
              />
            </div>

            {/* Equipos fusionados */}
            <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Equipos fusionados
              </p>
              <div className="mt-3 space-y-2">
                {safeEquiposOriginales.map((equipo) => (
                  <div
                    key={equipo.equipoId}
                    className="flex items-center justify-between rounded-md border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/50"
                  >
                    <div>
                      <p className="text-sm font-black uppercase text-[#004a99]">
                        {equipo.equipoNombre || "Equipo"}
                      </p>
                      <p className="text-[10px] font-bold text-slate-500">
                        Supervisor: {equipo.supervisorNombre || "S/N"}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-[9px] font-black">
                      {(equipo.empleadosIds || []).length} miembros
                    </Badge>
                  </div>
                ))}
                {safeEquiposOriginales.length === 0 && (
                  <p className="py-4 text-center text-sm text-slate-500">
                    No hay equipos en este grupo
                  </p>
                )}
              </div>
            </div>

            {/* Tabla de miembros del grupo */}
            <div className="overflow-hidden rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
              <div className="border-b border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Miembros del grupo ({empleadosDelGrupo.length})
                </p>
              </div>
              <div className="max-h-80 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900">
                    <tr className="border-b border-slate-200 text-left dark:border-slate-800">
                      <th className="px-4 py-2 text-[10px] font-black uppercase text-slate-400">
                        Código
                      </th>
                      <th className="px-4 py-2 text-[10px] font-black uppercase text-slate-400">
                        Nombre
                      </th>
                      <th className="px-4 py-2 text-[10px] font-black uppercase text-slate-400">
                        Puesto
                      </th>
                      <th className="px-4 py-2 text-[10px] font-black uppercase text-slate-400">
                        Estado
                      </th>
                      <th className="px-4 py-2 text-[10px] font-black uppercase text-slate-400">
                        Origen
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {empleadosDelGrupo.map((miembro) => {
                      const origen = getOrigenEmpleado(miembro.id);
                      return (
                        <tr
                          key={miembro.id}
                          className="hover:bg-slate-50 dark:hover:bg-slate-900/50"
                        >
                          <td className="px-4 py-3 font-black text-[#004a99]">
                            {miembro.codigo}
                          </td>
                          <td className="px-4 py-3 font-bold text-slate-800 dark:text-slate-100">
                            {miembro.nombre}
                          </td>
                          <td className="px-4 py-3 text-slate-500">
                            {miembro.puesto}
                          </td>
                          <td className="px-4 py-3">
                            <Badge className="rounded-md border border-slate-200 bg-slate-50 text-[10px] font-black uppercase text-slate-500">
                              {miembro.estado}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            {origen && (
                              <span className="rounded bg-amber-100 px-2 py-0.5 text-[9px] font-black uppercase text-amber-700">
                                {origen}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {empleadosDelGrupo.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-8 text-center text-sm text-slate-500"
                        >
                          No hay miembros asignados a este grupo
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* COLUMNA DERECHA */}
          <aside className="space-y-4">
            {/* Información general */}
            <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-purple-100">
                  <Merge size={22} className="text-purple-700" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Grupo fusionado
                  </p>
                  <h4 className="text-sm font-black uppercase text-slate-900 dark:text-white">
                    {grupo.nombre || "Sin nombre"}
                  </h4>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <DetailInfo
                  icon={Calendar}
                  label="Fecha de fusión"
                  value={fechaFormateada}
                />
                <DetailInfo
                  icon={UsersRound}
                  label="Total integrantes"
                  value={safeEmpleadosIds.length.toString()}
                />
                <DetailInfo
                  icon={Layers}
                  label="Equipos fusionados"
                  value={safeEquiposOriginales.length.toString()}
                />
              </div>
            </div>

            {/* Lista de supervisores */}
            <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Supervisores del grupo
              </p>
              <div className="mt-3 space-y-3">
                {safeEquiposOriginales.map((equipo) => {
                  const initials = equipo.supervisorNombre
                    ? `${equipo.supervisorNombre.charAt(0)}${(equipo.supervisorNombre.split(" ")[1] || "").charAt(0)}`
                    : "SN";

                  return (
                    <div
                      key={equipo.supervisorId || equipo.equipoId}
                      className="flex items-center gap-3"
                    >
                      <Avatar className="h-10 w-10 border border-slate-200">
                        <AvatarFallback className="bg-[#004a99] text-xs font-black text-white">
                          {initials.toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-xs font-black uppercase text-slate-900 dark:text-white">
                          {equipo.supervisorNombre || "Sin Supervisor"}
                        </p>
                        <p className="text-[9px] font-bold text-slate-500">
                          {equipo.equipoNombre || "Equipo"}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {safeEquiposOriginales.length === 0 && (
                  <p className="py-4 text-center text-sm text-slate-500">
                    No hay supervisores asociados
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function InfoCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ size?: number }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
      <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
        <Icon size={13} /> {label}
      </p>
      <p className="mt-1 text-xl font-black text-slate-900 dark:text-white">
        {value}
      </p>
    </div>
  );
}

function DetailInfo({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ size?: number }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0 dark:border-slate-800">
      <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
        <Icon size={13} /> {label}
      </p>
      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
        {value}
      </p>
    </div>
  );
}
