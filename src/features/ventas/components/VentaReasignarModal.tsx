"use client";

import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AlertCircle, ArrowDown, Check, Loader2, UserRoundCog } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { AsesorSelect } from "@/features/bases/components/AsesorSelect";
import { mensajeError } from "@/features/bases/services/basesService";
import type { AsesorBase } from "@/features/bases/types/bases.types";
import { getInitials } from "@/lib/media";
import type { Venta } from "@/types/venta.types";
import { ventasService } from "../services/ventasService";
import { VentaResumenCliente } from "./VentaResumenCliente";

type VentaReasignarModalProps = {
  venta: Venta;
  onClose: () => void;
  onReasignada: () => void;
};

export function VentaReasignarModal({ venta, onClose, onReasignada }: VentaReasignarModalProps) {
  const [asesores, setAsesores] = useState<AsesorBase[]>([]);
  const [cargando, setCargando] = useState(true);
  const [nuevo, setNuevo] = useState<AsesorBase | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    ventasService
      .opcionesFiltro()
      .then((datos) => {
        if (!vigente) return;
        setAsesores(
          datos.asesores
            .filter((a) => a.activo && a.id !== venta.idAsesor)
            .map((a) => ({ id: a.id, nombre: a.nombre, cargo: a.cargo ?? "Asesor" })),
        );
      })
      .catch((e) => vigente && setError(mensajeError(e, "No se pudo cargar la lista de asesores.")))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [venta.idAsesor]);

  const confirmar = async () => {
    if (!nuevo) return;
    setGuardando(true);
    setError(null);
    try {
      await ventasService.reasignar(venta.id, nuevo.id);
      toast.success(`Registro #${venta.id} reasignado a ${nuevo.nombre}`);
      onReasignada();
      onClose();
    } catch (e) {
      setError(mensajeError(e, "No se pudo reasignar el registro."));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !guardando && onClose()}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-xl dark:bg-slate-900">
        <header className="flex items-center gap-4 border-b border-slate-200 px-6 py-5 pr-12 dark:border-slate-800">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm">
            <UserRoundCog size={20} />
          </div>
          <div className="min-w-0">
            <DialogTitle className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">Reasignar registro</DialogTitle>
            <DialogDescription className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              Transfiere el cliente a la bandeja de otro asesor
            </DialogDescription>
          </div>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <VentaResumenCliente venta={venta} />

          <div>
            <p className="mb-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Asesor actual</p>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-200">
                {getInitials(venta.asesor)}
              </span>
              <span className="truncate text-xs font-bold uppercase text-slate-700 dark:text-slate-200">{venta.asesor}</span>
              <EtiquetaVendedorVodafone id={venta.idAsesor} />
            </div>

            <div className="flex justify-center py-1 text-slate-300 dark:text-slate-600">
              <ArrowDown size={16} />
            </div>

            <p className="mb-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Nuevo asesor</p>
            {cargando ? (
              <div className="h-11 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            ) : (
              <AsesorSelect value={nuevo} opciones={asesores} onChange={setNuevo} />
            )}
          </div>

          <p className="rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs font-medium text-slate-600 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-slate-300">
            El registro conserva su estado y comentarios. La fecha de asignación pasa a ser hoy y se agrega una nota en el historial.
          </p>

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
            onClick={() => void confirmar()}
            disabled={!nuevo || guardando}
            className="flex h-10 items-center gap-2 rounded-full bg-[#004a99] px-4 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[#004a99]"
          >
            {guardando ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
            {guardando ? "Reasignando…" : "Confirmar reasignación"}
          </button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
