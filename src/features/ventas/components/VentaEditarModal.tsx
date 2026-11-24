"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AlertCircle, Check, Loader2, SquarePen } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useEstadosBase } from "@/features/bases/hooks/useEstadosBase";
import { mensajeError } from "@/features/bases/services/basesService";
import type { Venta } from "@/types/venta.types";
import { ventasService } from "../services/ventasService";
import { SelectBuscable, type OpcionBuscable } from "./SelectBuscable";
import { VentaResumenCliente } from "./VentaResumenCliente";

type VentaEditarModalProps = {
  venta: Venta;
  onClose: () => void;
  onGuardada: () => void;
};

const MAXIMO_CARACTERES = 2000;
const SIN_ESTADO = "sin-estado";

function PuntoColor({ color }: { color: string }) {
  return <span className="h-3 w-3 shrink-0 rounded-full ring-1 ring-black/10" style={{ backgroundColor: color }} />;
}

export function VentaEditarModal({ venta, onClose, onGuardada }: VentaEditarModalProps) {
  const { estados } = useEstadosBase();
  const estadoInicial = venta.estado ? String(venta.estado.id) : SIN_ESTADO;
  const [estado, setEstado] = useState(estadoInicial);
  const [observacion, setObservacion] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const opciones: OpcionBuscable[] = useMemo(
    () => [
      { value: SIN_ESTADO, label: "Sin estado", icono: <PuntoColor color="#CBD5E1" /> },
      ...estados.map((e) => ({ value: String(e.id), label: e.nombre, icono: <PuntoColor color={e.color} /> })),
    ],
    [estados],
  );

  const hayCambios = estado !== estadoInicial || observacion.trim().length > 0;

  const guardar = async () => {
    if (!hayCambios || guardando) return;
    setGuardando(true);
    setError(null);
    try {
      await ventasService.editar(venta.id, {
        id_estado: estado === SIN_ESTADO ? null : Number(estado),
        observacion: observacion.trim() || undefined,
      });
      toast.success(`Registro #${venta.id} actualizado`);
      onGuardada();
      onClose();
    } catch (e) {
      setError(mensajeError(e, "No se pudieron guardar los cambios."));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !guardando && onClose()}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-xl dark:bg-slate-900">
        <header className="flex items-center gap-4 border-b border-slate-200 px-6 py-5 pr-12 dark:border-slate-800">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-amber-500 text-white shadow-sm">
            <SquarePen size={20} />
          </div>
          <div className="min-w-0">
            <DialogTitle className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">Editar registro</DialogTitle>
            <DialogDescription className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              Actualiza el estado del cliente y registra una observación
            </DialogDescription>
          </div>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <VentaResumenCliente venta={venta} />

          <div>
            <p className="mb-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Estado</p>
            <SelectBuscable
              value={estado}
              onChange={setEstado}
              opciones={opciones}
              placeholderBusqueda="Buscar estado..."
              vacio="No se encontró ningún estado."
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="observacion-registro" className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Observación
              </label>
              <span className="text-[10px] font-semibold tabular-nums text-slate-400">
                {observacion.length}/{MAXIMO_CARACTERES}
              </span>
            </div>
            <textarea
              id="observacion-registro"
              value={observacion}
              onChange={(e) => setObservacion(e.target.value)}
              rows={4}
              maxLength={MAXIMO_CARACTERES}
              disabled={guardando}
              placeholder="Escribe una observación del cliente (opcional)..."
              className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 shadow-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <p className="mt-1 text-[11px] font-medium text-slate-400">
              Se guarda en el historial de comentarios. El cambio de estado también queda registrado.
            </p>
          </div>

          {error && (
            <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              {error}
            </p>
          )}
        </div>

        <footer className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={guardando}
            className="flex h-10 items-center rounded-full border border-slate-200 bg-white px-4 text-[11px] font-black uppercase text-slate-600 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => void guardar()}
            disabled={!hayCambios || guardando}
            className="flex h-10 items-center gap-2 rounded-full bg-[#004a99] px-4 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[#004a99]"
          >
            {guardando ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
            {guardando ? "Guardando…" : "Guardar cambios"}
          </button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
