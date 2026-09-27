// src/features/equipos/components/GrupoFusionadoCard.tsx
"use client";
import { Eye, Layers, Merge, Pencil, UsersRound, X } from "lucide-react";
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
    <Card className="flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <CardContent className="flex h-full flex-1 flex-col p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-[#5C9DFF]">
              <Merge size={14} className="mr-1 inline" />
              GRUPO FUSIONADO · {fechaFormateada}
            </p>
            <h3 className="mt-1 truncate text-lg font-black uppercase text-slate-900 dark:text-white">
              {grupo.nombre || "Sin nombre"}
            </h3>
          </div>
          <span className="inline-flex shrink-0 items-center rounded-full bg-purple-600 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white">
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

        <div className="mt-4 grid gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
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
          <button
            type="button"
            onClick={() => onVerDetalle(grupo)}
            className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-black uppercase text-slate-600 transition-colors hover:border-[#004a99] hover:bg-[#004a99] hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-[#004a99] dark:hover:bg-[#004a99] dark:hover:text-white"
          >
            <Eye size={15} />
            Ver grupo
          </button>
          {canManage && (
            <>
              <button
                type="button"
                onClick={() => onEditar(grupo)}
                className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-black uppercase text-slate-600 transition-colors hover:border-amber-500 hover:bg-amber-500 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-amber-500 dark:hover:bg-amber-500 dark:hover:text-white"
              >
                <Pencil size={15} />
                Editar grupo
              </button>
              <button
                type="button"
                onClick={() => onEliminar(grupo.id)}
                className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-black uppercase text-red-600 transition-colors hover:border-red-500 hover:bg-red-500 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-red-400 dark:hover:border-red-500 dark:hover:bg-red-500 dark:hover:text-white"
              >
                <X size={15} />
                Deshacer fusión
              </button>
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
