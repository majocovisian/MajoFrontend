// src/features/equipos/components/EquipoDetailsModal.tsx
"use client";

import {
  BarChart3,
  Mail,
  MapPin,
  Phone,
  UserRound,
  UsersRound,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import type { Equipo } from "@/types/equipo.types";

interface Props {
  equipo: Equipo | null;
  isOpen: boolean;
  onClose: () => void;
}

export function EquipoDetailsModal({ equipo, isOpen, onClose }: Props) {
  // ✅ VALORES POR DEFECTO SEGUROS PARA EVITAR CRASHES
  const safeSupervisor = equipo?.supervisor || {
    nombre: "Sin Asignar",
    email: "",
    telefono: "",
    avatar: "",
  };
  const safeMiembros = equipo?.miembros || [];
  const safeDescripcion = equipo?.descripcion || "Sin descripción disponible";
  const safeObjetivo = equipo?.objetivo || "Sin objetivo definido";
  const safeProductividad = equipo?.productividad ?? 0;
  const safeAsistencia = equipo?.asistencia ?? 0;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[min(1080px,calc(100vw-2rem))]! max-w-[min(1080px,calc(100vw-2rem))]! overflow-hidden rounded-md p-0 sm:max-w-[min(1080px,calc(100vw-2rem))]!">
        <DialogHeader className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-left dark:border-slate-800 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-[#004a99]">
            <UsersRound size={20} /> Detalle del equipo
          </DialogTitle>
          <DialogDescription>
            Supervisor, métricas, miembros y datos operativos del equipo.
          </DialogDescription>
        </DialogHeader>

        {equipo && (
          <div className="grid max-h-[76vh] gap-4 overflow-y-auto p-5 lg:grid-cols-[1fr_340px]">
            <section className="space-y-4">
              {/* Header del equipo */}
              <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#0061bd]">
                      {equipo.codigo} · {equipo.campania}
                    </p>
                    <h3 className="mt-1 text-xl font-black uppercase text-slate-900 dark:text-white">
                      {equipo.nombre}
                    </h3>
                  </div>
                  <Badge className="rounded-md bg-[#004a99] px-2 py-1 text-[10px] font-black uppercase text-white">
                    {equipo.estado}
                  </Badge>
                </div>
                <p className="mt-4 text-sm font-medium leading-6 text-slate-600 dark:text-slate-300">
                  {safeDescripcion}
                </p>
              </div>

              {/* Info rápida */}
              <div className="grid gap-3 md:grid-cols-3">
                <Info
                  icon={MapPin}
                  label="Ubicación"
                  value={equipo.ubicacion || "-"}
                />
                <Info
                  icon={BarChart3}
                  label="Turno"
                  value={equipo.turno || "-"}
                />
                <Info
                  icon={UsersRound}
                  label="Miembros"
                  value={`${safeMiembros.length} personas`}
                />
              </div>

              {/* Objetivo operativo */}
              <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Objetivo operativo
                </p>
                <p className="mt-2 text-sm font-semibold leading-6 text-slate-700 dark:text-slate-200">
                  {safeObjetivo}
                </p>
              </div>

              {/* Tabla de miembros */}
              <div className="overflow-hidden rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
                <div className="border-b border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Miembros del equipo ({safeMiembros.length})
                  </p>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {safeMiembros.length > 0 ? (
                    safeMiembros.map((miembro) => (
                      <div
                        key={miembro.id}
                        className="grid gap-3 px-4 py-3 text-sm md:grid-cols-[90px_1fr_120px_110px_90px]"
                      >
                        <span className="font-black text-[#004a99]">
                          {miembro.codigo}
                        </span>
                        <span className="font-bold text-slate-800 dark:text-slate-100">
                          {miembro.nombre}
                        </span>
                        <span className="text-slate-500">{miembro.puesto}</span>
                        <Badge className="w-fit rounded-md border border-slate-200 bg-slate-50 text-[10px] font-black uppercase text-slate-500">
                          {miembro.estado}
                        </Badge>
                        <span className="text-right font-black text-slate-700 dark:text-slate-200">
                          {miembro.productividad ?? 0}%
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="py-8 text-center text-sm text-slate-500">
                      No hay miembros asignados a este equipo
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Columna derecha */}
            <aside className="space-y-4">
              {/* Tarjeta de supervisor */}
              <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12 border border-slate-200">
                    <AvatarFallback className="bg-[#004a99] font-black text-white">
                      {safeSupervisor.nombre.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                      Supervisor
                    </p>
                    <h4 className="text-sm font-black uppercase text-slate-900 dark:text-white">
                      {safeSupervisor.nombre}
                    </h4>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <Info
                    icon={Mail}
                    label="Email"
                    value={safeSupervisor.email || "-"}
                  />
                  <Info
                    icon={Phone}
                    label="Teléfono"
                    value={safeSupervisor.telefono || "-"}
                  />
                  <Info
                    icon={UserRound}
                    label="Creación"
                    value={equipo.fechaCreacion || "-"}
                  />
                </div>
              </div>

              {/* Métricas */}
              <Metric label="Productividad" value={safeProductividad} />
              <Metric label="Asistencia" value={safeAsistencia} />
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
    <div className="rounded-md border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
      <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
        <Icon size={13} /> {label}
      </p>
      <p className="mt-1 wrap-break-word text-sm font-bold text-slate-800 dark:text-slate-100">
        {value}
      </p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
      <div className="mb-2 flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
        <span className="text-slate-400">{label}</span>
        <span className="text-[#004a99]">{value}%</span>
      </div>
      <Progress
        value={value}
        className="h-2 bg-slate-100"
        indicatorClassName="bg-[#004a99]"
      />
    </div>
  );
}
