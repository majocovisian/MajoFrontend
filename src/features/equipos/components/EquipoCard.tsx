// src/features/equipos/components/EquipoCard.tsx
import {
  BarChart3,
  Eye,
  Pencil,
  Trash2,
  UserRound,
  UsersRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  Activo: "border-emerald-200 bg-emerald-50 text-emerald-700",
  "En Pausa": "border-amber-200 bg-amber-50 text-amber-700",
  Reestructuración: "border-blue-200 bg-blue-50 text-[#004a99]",
};

export function EquipoCard({
  equipo,
  canManage,
  onView,
  onEdit,
  onDelete,
}: Props) {
  // ✅ VALORES POR DEFECTO SEGUROS PARA EVITAR ERRORES DE NULL
  const supervisorNombre = equipo.supervisor?.nombre || "Sin Asignar";
  const miembrosCount = equipo.miembros?.length || 0;
  const objetivo = equipo.objetivo || "Sin objetivo definido";
  const turno = equipo.turno || "-";
  const productividad = equipo.productividad ?? 0;
  const asistencia = equipo.asistencia ?? 0;

  return (
    <Card className="flex h-full min-h-82.5 flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
      <CardContent className="flex h-full flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
              {equipo.codigo} · {equipo.campania}
            </p>
            <h3 className="mt-1 truncate text-lg font-black uppercase text-slate-900 dark:text-white">
              {equipo.nombre}
            </h3>
          </div>
          <Badge
            className={`shrink-0 rounded-md border px-2 py-1 text-[10px] font-black uppercase ${estadoStyles[equipo.estado]}`}
          >
            {equipo.estado}
          </Badge>
        </div>

        <p className="mt-3 line-clamp-2 min-h-10 text-sm font-medium leading-5 text-slate-600 dark:text-slate-300">
          {objetivo}
        </p>

        <div className="mt-4 grid gap-3 rounded-md border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <Info icon={UserRound} label="Supervisor" value={supervisorNombre} />
          <Info
            icon={UsersRound}
            label="Miembros"
            value={`${miembrosCount} integrantes`}
          />
          <Info icon={BarChart3} label="Turno" value={turno} />
        </div>

        <div className="mt-4 grid gap-3">
          <Metric label="Productividad" value={productividad} />
          <Metric label="Asistencia" value={asistencia} />
        </div>

        <div className="mt-auto flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <Button
            variant="outline"
            size="sm"
            className="h-8 rounded-md text-[10px] font-black uppercase"
            onClick={onView}
          >
            <Eye size={14} />
            Ver
          </Button>
          {canManage && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-md text-[10px] font-black uppercase"
                onClick={onEdit}
              >
                <Pencil size={14} />
                Editar
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-md text-red-600 hover:bg-red-50"
                onClick={onDelete}
                title="Eliminar"
              >
                <Trash2 size={14} />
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

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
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
