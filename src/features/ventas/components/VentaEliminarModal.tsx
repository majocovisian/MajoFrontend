"use client";

import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import { useState } from "react";
import { toast } from "sonner";
import { AlertCircle, Loader2, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { mensajeError } from "@/features/bases/services/basesService";
import type { Venta } from "@/types/venta.types";
import { ventasService } from "../services/ventasService";
import { VentaResumenCliente } from "./VentaResumenCliente";

type VentaEliminarModalProps = {
  venta: Venta;
  onClose: () => void;
  onEliminada: () => void;
};

export function VentaEliminarModal({ venta, onClose, onEliminada }: VentaEliminarModalProps) {
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirmar = async () => {
    setEliminando(true);
    setError(null);
    try {
      await ventasService.eliminar(venta.id);
      toast.success(`Registro #${venta.id} eliminado`);
      onEliminada();
      onClose();
    } catch (e) {
      setError(mensajeError(e, "No se pudo eliminar el registro."));
    } finally {
      setEliminando(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !eliminando && onClose()}>
      <DialogContent className="gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-lg dark:bg-slate-900">
        <div className="flex flex-col items-center px-6 pb-5 pt-7 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
            <Trash2 size={22} />
          </span>
          <DialogTitle className="mt-4 text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">
            ¿Eliminar este registro?
          </DialogTitle>
          <DialogDescription className="mt-1 max-w-sm text-xs font-medium text-slate-500 dark:text-slate-400">
            Se borrará definitivamente de la base junto con sus{" "}
            <b>
              {venta.totalComentarios} comentario{venta.totalComentarios === 1 ? "" : "s"}
            </b>
            . Esta acción no se puede deshacer.
          </DialogDescription>

          <div className="mt-5 w-full text-left">
            <VentaResumenCliente venta={venta} />
            <p className="mt-2 text-[11px] font-semibold text-slate-400">
              Asesor: <span className="uppercase text-slate-600 dark:text-slate-300">{venta.asesor}</span> <EtiquetaVendedorVodafone id={venta.idAsesor} className="ml-2" />
            </p>
          </div>

          <p className="mt-4 w-full rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-xs font-medium text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            El número <b className="font-mono">{venta.numero}</b> quedará libre y podrá volver a cargarse en una base nueva.
          </p>

          {error && (
            <p role="alert" className="mt-3 flex w-full items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-left text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              {error}
            </p>
          )}
        </div>

        <footer className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={eliminando}
            className="flex h-10 items-center rounded-full border border-slate-200 bg-white px-4 text-[11px] font-black uppercase text-slate-600 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => void confirmar()}
            disabled={eliminando}
            className="flex h-10 items-center gap-2 rounded-full bg-rose-600 px-4 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {eliminando ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
            {eliminando ? "Eliminando…" : "Eliminar registro"}
          </button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
