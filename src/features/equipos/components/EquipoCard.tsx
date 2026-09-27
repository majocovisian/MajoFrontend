// src/features/equipos/components/EquipoCard.tsx
import {
  BarChart3,
  Eye,
  Pencil,
  Trash2,
  UserRound,
  UsersRound,
  Info,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Equipo, EstadoEquipo } from "@/types/equipo.types";

interface Props {
  equipo: Equipo;
  canManage: boolean;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const estadoStyles: Record<EstadoEquipo, string> = {
  Activo:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-400",
  Inactivo:
    "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400",
};

export function EquipoCard({
  equipo,
  canManage,
  onView,
  onEdit,
  onDelete,
}: Props) {
  const supervisorNombre = equipo.supervisor?.nombre || "Sin Asignar";
  const miembrosCount = equipo.miembros?.length || 0;
  const objetivo = equipo.objetivo || "Sin objetivo definido";
  const asistencia = equipo.asistencia ?? 0;

  return (
    <Card className="flex h-full min-h-[320px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <CardContent className="flex h-full flex-1 flex-col p-5">
        {/* HEADER: Título + Badge */}
        <div className="flex items-center justify-between gap-3">
          <h3 className="min-w-0 flex-1 truncate text-lg font-black uppercase text-slate-900 dark:text-white">
            {equipo.nombre}
          </h3>
          <span
            className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white ${
              equipo.estado === "Activo" ? "bg-emerald-500" : "bg-slate-500"
            }`}
          >
            {equipo.estado}
          </span>
        </div>

        {/* Descripción / Objetivo */}
        <p className="mt-3 line-clamp-2 min-h-[40px] text-sm font-medium leading-5 text-slate-600 dark:text-slate-300">
          {objetivo}
        </p>

        {/* Grid de Info */}
        <div className="mt-4 grid gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
          <InfoRow
            icon={UserRound}
            label="Supervisor"
            value={supervisorNombre}
          />
          <InfoRow
            icon={UsersRound}
            label="Miembros"
            value={`${miembrosCount} integrantes`}
          />
        </div>

        {/* Asistencia */}
        <div className="mt-4">
          <Metric label="Asistencia" value={asistencia} />
          <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Info size={12} className="mt-0.5 shrink-0" />
            <span>
              Se calcula dividiendo las asistencias puntuales entre los días
              laborables esperados en el mes actual.
            </span>
          </p>
        </div>

        {/* Botones de acción */}
        <div className="mt-auto flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onView}
            className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-black uppercase text-slate-600 transition-colors hover:border-[#004a99] hover:bg-[#004a99] hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-[#004a99] dark:hover:bg-[#004a99] dark:hover:text-white"
          >
            <Eye size={15} />
            Ver
          </button>
          {canManage && (
            <>
              <button
                type="button"
                onClick={onEdit}
                className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-black uppercase text-slate-600 transition-colors hover:border-amber-500 hover:bg-amber-500 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-amber-500 dark:hover:bg-amber-500 dark:hover:text-white"
              >
                <Pencil size={15} />
                Editar
              </button>
              <button
                type="button"
                onClick={onDelete}
                title="Eliminar"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-red-500 hover:bg-red-500 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-red-500 dark:hover:bg-red-500 dark:hover:text-white"
              >
                <Trash2 size={15} />
              </button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function InfoRow({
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
      <span className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
        <Icon size={14} />
        {label}
      </span>
      <span className="truncate text-right text-sm font-bold text-slate-700 dark:text-slate-200">
        {value}
      </span>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
          {label}
        </span>
        <span className="text-sm font-black text-[#004a99] dark:text-[#5C9DFF]">
          {value}%
        </span>
      </div>
      <Progress
        value={value}
        className="h-2 bg-slate-100 dark:bg-slate-800"
        indicatorClassName="bg-[#004a99]"
      />
    </div>
  );
}
