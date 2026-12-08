"use client";
import * as React from "react";
import { ArrowRight, History, Loader2, UserRound } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  historialHorarioService,
  type CambioHorario,
  type FiltrosCambiosHorario,
  type TipoCambioHorario,
} from "../services/historialHorarioService";

const ETIQUETA_TIPO: Record<TipoCambioHorario, string> = {
  asignacion: "Cambio de horario asignado",
  plantilla: "Cambio en plantilla de horario",
  registro: "Ajuste de asistencia",
};

const COLOR_TIPO: Record<TipoCambioHorario, string> = {
  asignacion:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  plantilla:
    "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  registro:
    "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
};

const formatoMomento = new Intl.DateTimeFormat("es-PE", {
  timeZone: "America/Lima",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

const momento = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : formatoMomento.format(d);
};

const fechaCorta = (key: string | null) =>
  key ? key.split("-").reverse().join("/") : "—";

const rango = (entrada: string | null, salida: string | null) =>
  entrada || salida ? `${entrada ?? "--:--"} – ${salida ?? "--:--"}` : "—";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titulo: string;
  descripcion?: string;
  filtros: FiltrosCambiosHorario;
  mostrarEmpleado?: boolean;
}

export function HistorialCambiosHorarioDialog({
  open,
  onOpenChange,
  titulo,
  descripcion,
  filtros,
  mostrarEmpleado = true,
}: Props) {
  const [cambios, setCambios] = React.useState<CambioHorario[]>([]);
  const [cargando, setCargando] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const claveFiltros = JSON.stringify(filtros);

  React.useEffect(() => {
    if (!open) return;
    let vigente = true;
    setCargando(true);
    setError(null);
    historialHorarioService
      .listar(JSON.parse(claveFiltros))
      .then((r) => vigente && setCambios(r))
      .catch(() => vigente && setError("No se pudo cargar el historial."))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [open, claveFiltros]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-hidden flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <DialogHeader className="border-b border-slate-100 pb-4 dark:border-slate-700">
          <DialogTitle className="text-xl flex items-center gap-2">
            <History size={20} className="text-[#0061bd]" /> {titulo}
          </DialogTitle>
          {descripcion && <DialogDescription>{descripcion}</DialogDescription>}
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-1 space-y-3">
          {cargando ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
              <Loader2 size={18} className="animate-spin" /> Cargando historial…
            </div>
          ) : error ? (
            <p className="py-10 text-center text-sm font-semibold text-red-600">
              {error}
            </p>
          ) : cambios.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No hay cambios de horario registrados.
            </p>
          ) : (
            cambios.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${COLOR_TIPO[c.tipo] ?? ""}`}
                  >
                    {ETIQUETA_TIPO[c.tipo] ?? c.tipo}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                    {momento(c.modificado_en)}
                  </span>
                </div>

                {mostrarEmpleado && (c.empleado || c.horario) && (
                  <p className="mt-2 text-sm font-black text-slate-800 dark:text-slate-100">
                    {c.empleado ?? `Horario: ${c.horario}`}
                  </p>
                )}

                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm tabular-nums">
                  <span className="rounded-md bg-slate-100 px-2 py-1 font-bold text-slate-600 line-through decoration-slate-400 dark:bg-slate-800 dark:text-slate-300">
                    {rango(c.hora_entrada_anterior, c.hora_salida_anterior)}
                  </span>
                  <ArrowRight size={14} className="text-slate-400" />
                  <span className="rounded-md bg-emerald-50 px-2 py-1 font-bold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                    {rango(c.hora_entrada_nueva, c.hora_salida_nueva)}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Día afectado: {fechaCorta(c.fecha_afectada)}
                  </span>
                </div>

                {c.detalle && (
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                    {c.detalle}
                  </p>
                )}

                <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <UserRound size={13} /> Modificado por{" "}
                  <span className="font-black text-slate-700 dark:text-slate-200">
                    {c.modificado_por_nombre ?? "Desconocido"}
                  </span>
                </p>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
