// src/features/equipos/components/GrupoFusionadoCard.tsx
"use client";

import {
  BarChart3,
  Eye,
  Layers,
  Merge,
  Pencil,
  UsersRound,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { GrupoFusionado } from "@/types/equipo.types";
import type { MiembroEquipoDetalle } from "@/types/equipo.types";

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
  // ✅ PROTECCIÓN CONTRA UNDEFINED EN ARRAYS DEL BACKEND
  const safeEmpleadosIds = grupo.empleadosIds || [];
  const safeEquiposOriginales = grupo.equiposOriginales || [];
  const safeSupervisoresIds = grupo.supervisoresIds || [];

  const empleadosDelGrupo = (empleados || []).filter((emp) =>
    safeEmpleadosIds.includes(emp.id),
  );

  const fechaFormateada = grupo.fechaFusion
    ? new Date(grupo.fechaFusion).toLocaleDateString("es-ES", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Fecha desconocida";

  return (
    <Card className="flex h-full flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
      <CardContent className="flex h-full flex-1 flex-col p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
              <Merge size={12} className="mr-1 inline" />
              GRUPO FUSIONADO · {fechaFormateada}
            </p>
            <h3 className="mt-1 text-lg font-black uppercase text-slate-900 dark:text-white">
              {grupo.nombre || "Sin nombre"}
            </h3>
          </div>
          <Badge className="shrink-0 rounded-md border border-purple-200 bg-purple-50 px-2 py-1 text-[10px] font-black uppercase text-purple-700">
            {safeEquiposOriginales.length} equipos
          </Badge>
        </div>

        {/* Equipos originales */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {safeEquiposOriginales.map((eq) => (
            <span
              key={eq.equipoId}
              className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              {eq.equipoNombre || "Equipo"} ({eq.supervisorNombre || "S/N"})
            </span>
          ))}
        </div>

        {/* Info del grupo */}
        <div className="mt-4 grid gap-3 rounded-md border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <Info
            icon={UsersRound}
            label="Integrantes"
            value={`${safeEmpleadosIds.length} miembros`}
          />
          <Info
            icon={Layers}
            label="Equipos"
            value={`${safeEquiposOriginales.length} equipos fusionados`}
          />
          <Info
            icon={BarChart3}
            label="Supervisores"
            value={safeSupervisoresIds.length.toString()}
          />
        </div>

        {/* Botones */}
        <div className="mt-auto flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <Button
            variant="outline"
            size="sm"
            className="h-8 rounded-md text-[10px] font-black uppercase"
            onClick={() => onVerDetalle(grupo)}
          >
            <Eye size={14} />
            Ver grupo
          </Button>
          {canManage && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-md text-[10px] font-black uppercase"
                onClick={() => onEditar(grupo)}
              >
                <Pencil size={14} />
                Editar grupo
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-md border-red-200 text-[10px] font-black uppercase text-red-600 hover:bg-red-50"
                onClick={() => onEliminar(grupo.id)}
              >
                <X size={14} />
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
    <div className="grid grid-cols-[90px_1fr] items-center gap-3">
      <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
        <Icon size={13} />
        {label}
      </span>
      <span className="truncate text-right text-xs font-bold text-slate-700 dark:text-slate-200">
        {value}
      </span>
    </div>
  );
}
