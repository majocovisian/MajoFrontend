// src/features/equipos/components/EquipoDetailsModal.tsx
"use client";
import {
  Mail,
  UserRound,
  UsersRound,
  Briefcase,
  ArrowBigRight,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { getAvatarUrl, getInitials } from "@/lib/media";
import type { Equipo } from "@/types/equipo.types";

interface Props {
  equipo: Equipo | null;
  isOpen: boolean;
  onClose: () => void;
}

export function EquipoDetailsModal({ equipo, isOpen, onClose }: Props) {
  const safeSupervisor = equipo?.supervisor || {
    nombre: "Sin Asignar",
    email: "",
    telefono: "",
    avatar: "",
    tipoEmpleado: "",
  };
  const safeMiembros = equipo?.miembros || [];
  const safeObjetivo = equipo?.objetivo || "Sin objetivo definido";
  const safeAsistencia = equipo?.asistencia ?? 0;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[min(1080px,calc(100vw-2rem))]! max-w-[min(1080px,calc(100vw-2rem))]! overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl sm:max-w-[min(1080px,calc(100vw-2rem))]! dark:border-slate-700 dark:bg-slate-900">
        <DialogHeader className="border-b border-slate-100 bg-slate-50 px-6 py-4 text-left dark:border-slate-700 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-xl font-black uppercase text-[#004a99] dark:text-[#5C9DFF]">
            <UsersRound size={20} /> Detalle del equipo
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500 dark:text-slate-400">
            Supervisor, métricas, miembros y datos operativos del equipo.
          </DialogDescription>
        </DialogHeader>

        {equipo && (
          <div className="grid max-h-[76vh] gap-4 overflow-y-auto p-5 lg:grid-cols-[1fr_340px]">
            <section className="space-y-4">
              {/* Header del equipo */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#0061bd] dark:text-[#5C9DFF]">
                      {equipo.codigo}
                    </p>
                    <h3 className="mt-1 text-xl font-black uppercase text-slate-900 dark:text-white">
                      {equipo.nombre}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-black uppercase text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                      <UsersRound size={14} className="mr-1 inline" />
                      {safeMiembros.length} miembros
                    </Badge>
                    <Badge
                      className={`rounded-full px-3 py-1 text-[10px] font-black uppercase text-white ${
                        equipo.estado === "Activo" ? "bg-emerald-500" : "bg-slate-500"
                      }`}
                    >
                      {equipo.estado}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Objetivo operativo */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  Objetivo operativo
                </p>
                <p className="mt-2 text-base font-semibold leading-6 text-slate-700 dark:text-slate-200">
                  {safeObjetivo}
                </p>
              </div>

              {/* Tabla de miembros */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                <div className="border-b border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/50">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
                    Miembros del equipo ({safeMiembros.length})
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-800/50">
                      <tr className="border-b border-slate-200 text-left dark:border-slate-700">
                        <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                          Colaborador
                        </th>
                        <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                          Tipo empleado
                        </th>
                        <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                          Estado
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {safeMiembros.length > 0 ? (
                        safeMiembros.map((miembro) => (
                          <tr
                            key={miembro.id}
                            className="transition-colors hover:bg-[#004a99]/3 dark:hover:bg-slate-800/50"
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                <Avatar className="h-9 w-9 shrink-0 border border-slate-200 dark:border-slate-700">
                                  <AvatarImage
                                    src={
                                      getAvatarUrl(miembro.avatar) ?? undefined
                                    }
                                    alt={miembro.nombre}
                                  />
                                  <AvatarFallback className="bg-[#004a99] text-xs font-black text-white">
                                    {getInitials(miembro.nombre)}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="font-bold text-slate-800 dark:text-slate-100">
                                  {miembro.nombre}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                              {miembro.tipoEmpleado || miembro.puesto || "-"}
                            </td>
                            <td className="px-4 py-3">
                              <Badge
                                className={`w-fit rounded-full px-3 py-1 text-[10px] font-black uppercase text-white ${
                                  miembro.estado === "Activo" ? "bg-emerald-500" : miembro.estado === "Inactivo" ? "bg-red-500" : "bg-slate-500"
                                }`}
                              >
                                {miembro.estado}
                              </Badge>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={4}
                            className="py-8 text-center text-sm text-slate-500 dark:text-slate-400"
                          >
                            No hay miembros asignados a este equipo
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Columna derecha */}
            <aside className="space-y-4">
              {/* Tarjeta de supervisor */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12 border border-slate-200 dark:border-slate-700">
                    <AvatarImage
                      src={getAvatarUrl(safeSupervisor.avatar) ?? undefined}
                      alt={safeSupervisor.nombre}
                    />
                    <AvatarFallback className="bg-[#004a99] text-sm font-black text-white">
                      {getInitials(safeSupervisor.nombre)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
                      Supervisor
                    </p>
                    <h4 className="text-base font-black uppercase text-slate-900 dark:text-white">
                      {safeSupervisor.nombre}
                    </h4>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <Info
                    icon={Briefcase}
                    label="Tipo empleado"
                    value={safeSupervisor.tipoEmpleado || "-"}
                  />
                </div>
              </div>

              {/* Métrica de Asistencia */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
                    Asistencia
                  </span>
                  <span className="text-base font-black text-[#004a99] dark:text-[#5C9DFF]">
                    {safeAsistencia}%
                  </span>
                </div>
                <Progress
                  value={safeAsistencia}
                  className="h-2.5 bg-slate-100 dark:bg-slate-800"
                  indicatorClassName="bg-[#004a99]"
                />
                <p className="mt-3 flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <ArrowBigRight size={12} className="mt-0.5 shrink-0" />
                  <span>
                    Se calcula dividiendo las asistencias puntuales entre los
                    días laborables esperados en el mes actual.
                  </span>
                </p>
              </div>
            </aside>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ size?: number }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
      <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
        <Icon size={14} /> {label}
      </p>
      <p className="mt-1 break-words text-base font-bold text-slate-800 dark:text-slate-100">
        {value}
      </p>
    </div>
  );
}
