import {
  CalendarDays,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  UserRound,
  XCircle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
        "shrink-0 rounded-md border px-2.5 py-1 text-[10px] font-black uppercase tracking-widest",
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
}: Props) {
  const isPending = justificacion.estado === "pendiente";
  return (
    <Card
      className={cn(
        "group relative flex h-108.75 flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40 dark:hover:shadow-[0_0_20px_rgba(59,130,246,0.1)]",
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
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#004a99]/10 text-[#004a99] dark:bg-blue-400/10 dark:text-blue-200">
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
        <div className="mt-5 grid gap-3 rounded-md border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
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
            <span className="text-right text-xs font-bold uppercase text-[#004a99] dark:text-blue-200">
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
          <div className="mt-4 min-h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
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
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-md text-[10px] font-black uppercase"
              onClick={onViewDocument}
              disabled={!justificacion.documento.tieneArchivo}
            >
              <Eye size={14} />
              Ver
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-md"
              onClick={onDownloadDocument}
              title="Descargar documento"
              disabled={!justificacion.documento.tieneArchivo}
            >
              <Download size={15} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-md text-emerald-600 hover:bg-emerald-50 disabled:opacity-40 dark:text-emerald-300"
              onClick={onApprove}
              disabled={!isPending}
              title="Aprobar"
            >
              <CheckCircle2 size={16} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-md text-red-600 hover:bg-red-50 disabled:opacity-40 dark:text-red-300"
              onClick={onReject}
              disabled={!isPending}
              title="Desaprobar"
            >
              <XCircle size={16} />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
