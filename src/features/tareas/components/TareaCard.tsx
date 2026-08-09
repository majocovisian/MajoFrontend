"use client";

import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Eye,
  FileUp,
  PlayCircle,
  RotateCcw,
  Trash2,
  UserRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { LayoutRole } from "@/features/layout/types/layout.types";
import type { EstadoTarea, PrioridadTarea, Tarea } from "@/types/tarea.types";

interface Props {
  tarea: Tarea;
  role: LayoutRole;
  currentUserId: string | number;
  onStart: () => void;
  onSubmit: () => void;
  onReview: () => void;
  onCancel: () => void;
  onDelete: () => void;
  onView: () => void;
}

const estadoStyles: Record<EstadoTarea, string> = {
  Pendiente: "border-amber-200 bg-amber-50 text-amber-700",
  "En Progreso": "border-blue-200 bg-blue-50 text-blue-700",
  "En Revisión": "border-violet-200 bg-violet-50 text-violet-700",
  Devuelta: "border-red-200 bg-red-50 text-red-700",
  Completada: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Cancelada: "border-slate-200 bg-slate-100 text-slate-500",
};

const prioridadStyles: Record<PrioridadTarea, string> = {
  Baja: "text-slate-500",
  Media: "text-blue-600",
  Alta: "text-amber-600",
  Crítica: "text-red-600",
};

const estadoAccent: Record<EstadoTarea, string> = {
  Pendiente: "border-t-amber-500",
  "En Progreso": "border-t-blue-500",
  "En Revisión": "border-t-violet-500",
  Devuelta: "border-t-red-500",
  Completada: "border-t-emerald-500",
  Cancelada: "border-t-slate-400",
};

export function TareaCard({
  tarea,
  role,
  currentUserId,
  onStart,
  onSubmit,
  onReview,
  onCancel,
  onDelete,
  onView,
}: Props) {
  const isOwner = String(tarea.asignadoA?.id) === String(currentUserId);
  const canWork = ["Pendiente", "En Progreso", "Devuelta"].includes(tarea.estado);
  const canReview =
    (role === "admin" || role === "supervisor") && tarea.estado === "En Revisión";

  // 🆕 Control de botones de gestión según estado
  const puedeCancelar = tarea.estado !== "Completada" && tarea.estado !== "Cancelada";
  const puedeEliminar = tarea.estado !== "Completada";

  return (
    <Card
      className={cn(
        "flex h-[315px] flex-col overflow-hidden rounded-md border border-t-4 border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900",
        estadoAccent[tarea.estado]
      )}
    >
      <CardContent className="flex h-full flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#0061bd]">
              {tarea.id}
            </p>
            <h3 className="mt-1 line-clamp-2 text-sm font-black uppercase leading-5 text-slate-900 dark:text-white">
              {tarea.titulo}
            </h3>
          </div>
          <Badge className={cn("shrink-0 rounded-md border px-2 py-1 text-[9px] font-black uppercase", estadoStyles[tarea.estado])}>
            {tarea.estado}
          </Badge>
        </div>

        <div className="mt-4 grid gap-2 rounded-md border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="grid grid-cols-[96px_1fr] items-center gap-3">
            <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
              <UserRound size={13} /> Asignado
            </span>
            <span className="truncate text-right text-xs font-bold text-slate-700 dark:text-slate-200">
              {tarea.asignadoA?.nombre}
            </span>
          </div>
          <div className="grid grid-cols-[96px_1fr] items-center gap-3">
            <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
              <CalendarDays size={13} /> Vence
            </span>
            <span className="truncate text-right text-xs font-bold text-slate-700 dark:text-slate-200">
              {tarea.fechaVencimiento}
            </span>
          </div>
        </div>

        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
            <span className="text-slate-400">Progreso</span>
            <span className="text-[#004a99]">{tarea.progreso}%</span>
          </div>
          <Progress value={tarea.progreso} indicatorClassName="bg-[#004a99]" className="h-2 bg-slate-100" />
        </div>

        <div className="mt-auto border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" className="h-8 rounded-md px-2 text-[10px] font-black uppercase" onClick={onView}>
              <Eye size={14} /> Ver
            </Button>

            {/* Solo el asignado puede trabajar */}
            {isOwner && canWork && tarea.estado === "Pendiente" && (
              <Button size="icon" className="h-8 w-8 rounded-md bg-[#004a99] text-white hover:bg-[#0061bd]" onClick={onStart} title="Iniciar">
                <PlayCircle size={14} />
              </Button>
            )}
            {isOwner && canWork && (
              <Button size="icon" className="h-8 w-8 rounded-md bg-emerald-600 text-white hover:bg-emerald-700" onClick={onSubmit} title="Entregar">
                <FileUp size={14} />
              </Button>
            )}

            {/* Solo supervisor/admin puede revisar */}
            {canReview && (
              <Button size="icon" className="h-8 w-8 rounded-md bg-[#004a99] text-white hover:bg-[#0061bd]" onClick={onReview} title="Revisar">
                <CheckCircle2 size={14} />
              </Button>
            )}

            {/* Controles de gestión para Admin y Supervisor */}
            {(role === "admin" || role === "supervisor") && (
              <>
                {puedeCancelar && (
                  <Button variant="outline" size="icon" className="h-8 w-8 rounded-md" onClick={onCancel} title="Cancelar">
                    <RotateCcw size={14} />
                  </Button>
                )}
                {puedeEliminar && (
                  <Button variant="outline" size="icon" className="h-8 w-8 rounded-md text-red-600 hover:bg-red-50" onClick={onDelete} title="Eliminar">
                    <Trash2 size={14} />
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}