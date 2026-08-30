// src/features/equipos/components/GrupoFusionadoCard.tsx
"use client";
import { Eye, Layers, Merge, Pencil, UsersRound, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type {
  GrupoFusionado,
  MiembroEquipoDetalle,
} from "@/types/equipo.types";

interface Props {
  grupo: GrupoFusionado;
  empleados: MiembroEquipoDetalle[];
  getOrigenEmpleado: (empleadoId: number) => string | null;
  canManage: boolean;
  onVerDetalle: (grupo: GrupoFusionado) => void;
  onEditar: (grupo: GrupoFusionado) => void;
  onEliminar: (grupoId: string) => void;
}

export function GrupoFusionadoCard({
  grupo,
  empleados,
  getOrigenEmpleado,
  canManage,
  onVerDetalle,
  onEditar,
  onEliminar,
}: Props) {
  const safeEmpleadosIds = grupo.empleadosIds || [];
  const safeEquiposOriginales = grupo.equiposOriginales || [];
  const safeSupervisoresIds = grupo.supervisoresIds || [];

  const fechaFormateada = grupo.fechaFusion
    ? new Date(grupo.fechaFusion).toLocaleDateString("es-ES", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Fecha desconocida";

  return (
    <Card className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
      <CardContent className="flex h-full flex-1 flex-col p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-sky-400">
              <Merge size={14} className="mr-1 inline" />
              GRUPO FUSIONADO · {fechaFormateada}
            </p>
            <h3 className="mt-1 truncate text-lg font-black uppercase text-slate-900 dark:text-white">
              {grupo.nombre || "Sin nombre"}
            </h3>
          </div>
          <span className="inline-flex shrink-0 items-center rounded-md border border-purple-600 bg-purple-600 px-2.5 py-1 text-xs font-black uppercase text-white dark:border-purple-500 dark:bg-purple-500 dark:text-white">
            {safeEquiposOriginales.length} equipos
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {safeEquiposOriginales.map((eq) => (
            <span
              key={eq.equipoId}
              className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-bold uppercase text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              {eq.equipoNombre || "Equipo"} ({eq.supervisorNombre || "S/N"})
            </span>
          ))}
        </div>

        <div className="mt-4 grid gap-3 rounded-lg border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
          <Info
            icon={UsersRound}
            label="Integrantes"
            value={`${safeEmpleadosIds.length} miembros`}
          />
          <Info
            icon={Layers}
            label="Equipos"
            value={`${safeEquiposOriginales.length} fusionados`}
          />
          <Info
            icon={Merge}
            label="Supervisores"
            value={safeSupervisoresIds.length.toString()}
          />
        </div>

        <div className="mt-auto flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <Button
            variant="outline"
            size="sm"
            className="h-9 rounded-md text-sm font-black uppercase dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
            onClick={() => onVerDetalle(grupo)}
          >
            <Eye size={15} className="mr-1.5" />
            Ver grupo
          </Button>
          {canManage && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="h-9 rounded-md text-sm font-black uppercase dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
                onClick={() => onEditar(grupo)}
              >
                <Pencil size={15} className="mr-1.5" />
                Editar grupo
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-9 rounded-md border-red-200 text-sm font-black uppercase text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30"
                onClick={() => onEliminar(grupo.id)}
              >
                <X size={15} className="mr-1.5" />
                Deshacer fusión
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
        <Icon size={14} />
        {label}
      </span>
      <span className="truncate text-right text-sm font-bold text-slate-700 dark:text-slate-200">
        {value}
      </span>
    </div>
  );
}
