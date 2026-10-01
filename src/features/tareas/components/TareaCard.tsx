"use client";
import {
  CalendarDays,
  CheckCircle2,
  Edit3,
  Eye,
  FileUp,
  PlayCircle,
  RotateCcw,
  Trash2,
  Undo2,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { LayoutRole } from "@/features/layout/types/layout.types";
import type { EstadoTarea, Tarea } from "@/types/tarea.types";

interface Props {
  tarea: Tarea;
  role: LayoutRole;
  currentUserId: string | number;
  onStart: () => void;
  onSubmit: () => void;
  onReview: () => void;
  onCancel: () => void;
  onRehabilitate: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
}

const ESTADO_STYLES: Record<
  EstadoTarea,
  { bg: string; text: string; accent: string }
> = {
  Pendiente: { bg: "#d97706", text: "#ffffff", accent: "#f59e0b" },
  "En Progreso": { bg: "#2563eb", text: "#ffffff", accent: "#3b82f6" },
  "En Revisión": { bg: "#7c3aed", text: "#ffffff", accent: "#8b5cf6" },
  Devuelta: { bg: "#dc2626", text: "#ffffff", accent: "#ef4444" },
  Completada: { bg: "#059669", text: "#ffffff", accent: "#10b981" },
  Cancelada: { bg: "#64748b", text: "#ffffff", accent: "#94a3b8" },
};

function EstadoBadge({ estado }: { estado: EstadoTarea }) {
  const style = ESTADO_STYLES[estado];
  return (
    <div
      style={{ backgroundColor: style.bg, color: style.text }}
      className="inline-flex items-center rounded-md px-2 py-1 text-[9px] font-black uppercase tracking-wider"
    >
      {estado}
    </div>
  );
}

export function TareaCard({
  tarea,
  role,
  currentUserId,
  onStart,
  onSubmit,
  onReview,
  onCancel,
  onRehabilitate,
  onEdit,
  onDelete,
  onView,
}: Props) {
  const rolNorm = String(role ?? "").toLowerCase();
  const esAdmin = rolNorm.includes("admin");
  const esSupervisor = rolNorm.includes("super");
  const esJefe = esAdmin || esSupervisor;

  const isOwner = String(tarea.asignadoA?.id) === String(currentUserId);
  const isCreator = String(tarea.idCreador) === String(currentUserId);

  // Determinar si la tarea la asignó un Administrador
  // (Asumiendo que si la tarea la creó un Admin o el creador no es el supervisor actual ni un empleado común)
  const fueAsignadaPorAdmin = !isCreator && !esAdmin;

  // Lógica de Permisos solicitada
  const canWork = ["Pendiente", "En Progreso", "Devuelta"].includes(tarea.estado);
  const canReview = esJefe && tarea.estado === "En Revisión" && isCreator;

  // Si es Supervisor y la tarea se la asignó un Admin, actúa como un Empleado Normal:
  // Solo puede ver (Iniciar, Entregar/Completar y Cancelar).
  const esSupervisorComoEmpleado = esSupervisor && isOwner && fueAsignadaPorAdmin;

  const puedeEditar = esAdmin || (esSupervisor && isCreator);
  const puedeEliminar = esAdmin || (esSupervisor && isCreator);
  const puedeCancelar = (esJefe || isOwner) && tarea.estado !== "Completada" && tarea.estado !== "Cancelada";
  const puedeRehabilitar = (esJefe || isOwner) && tarea.estado === "Cancelada";

  const accentColor = ESTADO_STYLES[tarea.estado].accent;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <div
        className="h-1 w-full shrink-0"
        style={{ backgroundColor: accentColor }}
      />
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="mt-1 line-clamp-2 text-sm font-black uppercase leading-5 text-slate-900 dark:text-white">
              {tarea.titulo}
            </h3>
          </div>
          <EstadoBadge estado={tarea.estado} />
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
          <Progress
            value={tarea.progreso}
            indicatorClassName="bg-[#004a99]"
            className="h-2 bg-slate-100 dark:bg-slate-800"
          />
        </div>

        {tarea.descripcion && (
          <div className="mt-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Descripción
            </p>
            <p className="mt-1 line-clamp-3 text-xs font-medium leading-5 text-slate-500 dark:text-slate-300">
              {tarea.descripcion}
            </p>
          </div>
        )}

        {tarea.entregableEsperado && (
          <div className="mt-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Entregable esperado
            </p>
            <p className="mt-1 line-clamp-2 text-xs font-semibold leading-5 text-slate-600 dark:text-slate-200">
              {tarea.entregableEsperado}
            </p>
          </div>
        )}

        {tarea.estado === "Cancelada" && tarea.eliminacionEn && (
          <p className="mt-3 text-[10px] font-bold text-slate-400">
            Se eliminará automáticamente el{" "}
            {new Date(tarea.eliminacionEn).toLocaleString("es-PE", {
              day: "2-digit",
              month: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
            })}{" "}
            si no se rehabilita.
          </p>
        )}

        <div className="mb-4" />

        <div className="mt-auto border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex flex-nowrap items-center gap-1.5">
            {/* Botón Ver */}
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-md px-2 text-[10px] font-black uppercase"
              onClick={onView}
            >
              <Eye size={14} /> Ver
            </Button>

            {/* Solo si es Admin o si es Supervisor creador de la tarea */}
            {puedeEditar && (
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-md px-2 text-[10px] font-black uppercase text-[#004a99] hover:bg-[#004a99] hover:text-white dark:text-white"
                onClick={onEdit}
                title="Editar tarea"
              >
                <Edit3 size={14} /> Editar
              </Button>
            )}

            {/* Iniciar Tarea (Empleado o Supervisor asignado) */}
            {isOwner && canWork && tarea.estado === "Pendiente" && (
              <Button
                size="icon"
                className="h-8 w-8 rounded-md bg-[#004a99] text-white hover:bg-[#0061bd]"
                onClick={onStart}
                title="Iniciar"
              >
                <PlayCircle size={14} />
              </Button>
            )}

            {/* Entregar Tarea (Empleado o Supervisor asignado) */}
            {isOwner && canWork && (
              <Button
                size="icon"
                className="h-8 w-8 rounded-md bg-emerald-600 text-white hover:bg-emerald-700"
                onClick={onSubmit}
                title="Entregar"
              >
                <FileUp size={14} />
              </Button>
            )}

            {/* Revisar Tarea (Solo si fue creada por el supervisor/admin) */}
            {canReview && (
              <Button
                size="icon"
                className="h-8 w-8 rounded-md bg-[#004a99] text-white hover:bg-[#0061bd]"
                onClick={onReview}
                title="Revisar"
              >
                <CheckCircle2 size={14} />
              </Button>
            )}

            {/* Cancelar Tarea */}
            {puedeCancelar && (
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-md"
                onClick={onCancel}
                title="Cancelar"
              >
                <RotateCcw size={14} />
              </Button>
            )}

            {/* Rehabilitar tarea cancelada (se elimina sola si no se rehabilita a tiempo) */}
            {puedeRehabilitar && (
              <Button
                size="icon"
                className="h-8 w-8 shrink-0 rounded-md bg-emerald-600 text-white hover:bg-emerald-700"
                onClick={onRehabilitate}
                title="Rehabilitar tarea"
                aria-label="Rehabilitar tarea"
              >
                <Undo2 size={14} />
              </Button>
            )}

            {/* Eliminar Tarea (Oculto para supervisores si la tarea es de Admin) */}
            {puedeEliminar && (
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-md text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-700 dark:hover:text-red-300"
                onClick={onDelete}
                title="Eliminar tarea"
              >
                <Trash2 size={14} />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}