import {
  CalendarDays,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Trash2,
  UserRound,
  XCircle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type {
  EstadoJustificacion,
  Justificacion,
} from "@/types/justificacion.types";
import { etiquetaEstado } from "@/types/justificacion.types";

interface Props {
  justificacion: Justificacion;
  onApprove: () => void;
  onReject: () => void;
  onViewDocument: () => void;
  onDownloadDocument: () => void;
  /** Solo se pasa para el administrador: muestra el botón de eliminar. */
  onDelete?: () => void;
}

const estadoStyles: Record<EstadoJustificacion, string> = {
  pendiente: "bg-amber-50 text-amber-700 border-amber-200",
  aprobado: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rechazado: "bg-red-50 text-red-700 border-red-200",
};

// Color de la barra de acento superior según estado. Se aplica como
// background-color inline sobre un div propio (no como border-top vía
// clases de Tailwind), porque un border-top vía clases puede quedar
// tapado por otras clases de borde (p.ej. dark:border-slate-800) según
// el orden en que Tailwind genera las reglas en el CSS final. Un
// background-color inline no tiene ninguna clase "dark:" que compita
// con él, así que se ve igual en claro y oscuro.
const estadoBorderColors: Record<EstadoJustificacion, string> = {
  pendiente: "#f59e0b",
  aprobado: "#10b981",
  rechazado: "#ef4444",
};

const estadoBadgeColors: Record<
  EstadoJustificacion,
  { bg: string; text: string; border: string }
> = {
  pendiente: { bg: "#d97706", text: "#ffffff", border: "#f59e0b" },
  aprobado: { bg: "#059669", text: "#ffffff", border: "#10b981" },
  rechazado: { bg: "#dc2626", text: "#ffffff", border: "#ef4444" },
};

function EstadoBadge({ estado }: { estado: EstadoJustificacion }) {
  const style = estadoBadgeColors[estado];
  return (
    <Badge
      className={cn(
        "shrink-0 rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-widest",
        estadoStyles[estado],
      )}
      style={{
        backgroundColor: style.bg,
        color: style.text,
        borderColor: style.border,
      }}
    >
      {etiquetaEstado[estado]}
    </Badge>
  );
}

export function JustificacionCard({
  justificacion,
  onApprove,
  onReject,
  onViewDocument,
  onDownloadDocument,
  onDelete,
}: Props) {
  const isPending = justificacion.estado === "pendiente";
  return (
    <Card
      className={cn(
        "group relative flex h-108.75 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900",
      )}
    >
      {/* Barra de acento superior. Ver comentario de estadoBorderColors. */}
      <div
        className="absolute inset-x-0 top-0 h-1"
        style={{ backgroundColor: estadoBorderColors[justificacion.estado] }}
      />
      <CardContent className="flex h-full flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#004a99]/10 text-[#004a99] dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]">
              <FileText size={20} />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white">
                {justificacion.empleado}
              </h3>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                {justificacion.tipo}
              </p>
            </div>
          </div>
          <EstadoBadge estado={justificacion.estado} />
        </div>
        <div className="mt-5 grid gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
          <div className="grid grid-cols-[96px_1fr] items-center gap-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Tipo
            </span>
            <span className="text-right text-xs font-bold text-slate-700 dark:text-slate-200">
              {justificacion.tipo}
            </span>
          </div>
          <div className="grid grid-cols-[96px_1fr] items-center gap-3">
            <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
              <CalendarDays size={13} />
              Periodo
            </span>
            <span className="text-right text-xs font-bold text-slate-700 dark:text-slate-200">
              {justificacion.fechas}
            </span>
          </div>
          <div className="grid grid-cols-[96px_1fr] items-center gap-3">
            <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
              <UserRound size={13} />
              Solicita
            </span>
            <span className="text-right text-xs font-bold uppercase text-[#004a99] dark:text-[#5C9DFF]">
              {justificacion.supervisor ||
                (justificacion.solicitanteRol === "supervisor"
                  ? "Supervisor"
                  : "Admin")}
            </span>
          </div>
        </div>
        <p className="mt-4 min-h-12 line-clamp-2 text-sm font-medium leading-6 text-slate-600 dark:text-slate-300">
          {justificacion.casoDetalle}
        </p>
        {justificacion.comentarioAdmin && (
          <div className="mt-4 min-h-10 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            <span className="font-black uppercase text-slate-400">
              Comentario admin:{" "}
            </span>
            {justificacion.comentarioAdmin}
          </div>
        )}
        {!justificacion.comentarioAdmin && <div className="mt-4 min-h-10" />}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-black text-slate-800 dark:text-white">
              {justificacion.documento.originalName}
            </p>
            <p className="line-clamp-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {justificacion.documento.tieneArchivo
                ? "Documento adjunto"
                : "Sin documento"}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onViewDocument}
              disabled={!justificacion.documento.tieneArchivo}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-[10px] font-black uppercase text-slate-600 transition-colors hover:bg-[#004a99] hover:text-white hover:border-[#004a99] disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-slate-600 disabled:hover:border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-[#004a99] dark:hover:text-white dark:hover:border-[#004a99] dark:disabled:hover:bg-slate-800 dark:disabled:hover:text-slate-300 dark:disabled:hover:border-slate-700"
            >
              <Eye size={14} />
              Ver
            </button>
            <button
              type="button"
              onClick={onDownloadDocument}
              title="Descargar documento"
              disabled={!justificacion.documento.tieneArchivo}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-emerald-600 hover:text-white hover:border-emerald-600 disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-slate-600 disabled:hover:border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-emerald-600 dark:hover:text-white dark:hover:border-emerald-600 dark:disabled:hover:bg-slate-800 dark:disabled:hover:text-slate-300 dark:disabled:hover:border-slate-700"
            >
              <Download size={15} />
            </button>
            <button
              type="button"
              onClick={onApprove}
              disabled={justificacion.estado === "aprobado"}
              title={isPending ? "Aprobar" : "Cambiar a aprobado"}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-emerald-600 hover:text-white hover:border-emerald-600 disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-slate-600 disabled:hover:border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-emerald-600 dark:hover:text-white dark:hover:border-emerald-600 dark:disabled:hover:bg-slate-800 dark:disabled:hover:text-slate-300 dark:disabled:hover:border-slate-700"
            >
              <CheckCircle2 size={16} />
            </button>
            <button
              type="button"
              onClick={onReject}
              disabled={justificacion.estado === "rechazado"}
              title={isPending ? "Desaprobar" : "Cambiar a rechazado"}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-red-500 hover:text-white hover:border-red-500 disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-slate-600 disabled:hover:border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-red-500 dark:hover:text-white dark:hover:border-red-500 dark:disabled:hover:bg-slate-800 dark:disabled:hover:text-slate-300 dark:disabled:hover:border-slate-700"
            >
              <XCircle size={16} />
            </button>
            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                title="Eliminar justificación"
                aria-label="Eliminar justificación"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-200 bg-white text-red-600 transition-colors hover:bg-red-600 hover:text-white hover:border-red-600 dark:border-red-500/30 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-600 dark:hover:text-white dark:hover:border-red-600"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
