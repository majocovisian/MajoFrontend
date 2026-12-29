"use client";

import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { AlertCircle, Check, Loader2, UsersRound } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { AsesorSelect } from "@/features/bases/components/AsesorSelect";
import { mensajeError } from "@/features/bases/services/basesService";
import type { AsesorBase } from "@/features/bases/types/bases.types";
import { getInitials } from "@/lib/media";
import type { Venta } from "@/types/venta.types";
import { ventasService } from "../services/ventasService";

type VentaReasignarMasivoModalProps = {
  ventas: Venta[];
  onClose: () => void;
  onReasignadas: () => void;
};

const formato = new Intl.NumberFormat("es-ES");

export function VentaReasignarMasivoModal({ ventas, onClose, onReasignadas }: VentaReasignarMasivoModalProps) {
  const [asesores, setAsesores] = useState<AsesorBase[]>([]);
  const [cargando, setCargando] = useState(true);
  const [nuevo, setNuevo] = useState<AsesorBase | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const porAsesor = useMemo(() => {
    const grupos = new Map<number, { nombre: string; cantidad: number }>();
    ventas.forEach((v) => {
      const actual = grupos.get(v.idAsesor);
      grupos.set(v.idAsesor, { nombre: v.asesor, cantidad: (actual?.cantidad ?? 0) + 1 });
    });
    return [...grupos.entries()].map(([id, g]) => ({ id, ...g })).sort((a, b) => b.cantidad - a.cantidad);
  }, [ventas]);

  useEffect(() => {
    let vigente = true;
    ventasService
      .opcionesFiltro()
      .then((datos) => {
        if (!vigente) return;
        setAsesores(datos.asesores.filter((a) => a.activo).map((a) => ({ id: a.id, nombre: a.nombre, cargo: a.cargo ?? "Asesor" })));
      })
      .catch((e) => vigente && setError(mensajeError(e, "No se pudo cargar la lista de asesores.")))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, []);

  const yaSuyos = nuevo ? ventas.filter((v) => v.idAsesor === nuevo.id).length : 0;
  const aMover = ventas.length - yaSuyos;

  const confirmar = async () => {
    if (!nuevo || aMover === 0) return;
    setGuardando(true);
    setError(null);
    try {
      const r = await ventasService.reasignarMasivo(
        ventas.map((v) => v.id),
        nuevo.id,
      );
      const extras = [
        r.ya_eran_del_asesor > 0 ? `${formato.format(r.ya_eran_del_asesor)} ya eran suyos` : "",
        r.no_encontrados > 0 ? `${formato.format(r.no_encontrados)} no encontrados` : "",
      ].filter(Boolean);
      toast.success(
        `${formato.format(r.reasignados)} registro${r.reasignados === 1 ? "" : "s"} reasignado${r.reasignados === 1 ? "" : "s"} a ${r.asesor}${
          extras.length ? ` · ${extras.join(" · ")}` : ""
        }`,
      );
      onReasignadas();
      onClose();
    } catch (e) {
      setError(mensajeError(e, "No se pudieron reasignar los registros."));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !guardando && onClose()}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-xl dark:bg-slate-900">
        <header className="flex items-center gap-4 border-b border-slate-200 px-6 py-5 pr-12 dark:border-slate-800">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm">
            <UsersRound size={20} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <DialogTitle className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">Reasignar seleccionados</DialogTitle>
              <span className="rounded-full border border-[#004a99]/20 bg-[#004a99]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#004a99] dark:border-blue-300/20 dark:bg-blue-300/10 dark:text-blue-200">
                {formato.format(ventas.length)} registros
              </span>
            </div>
            <DialogDescription className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              Transfiere todos los registros marcados a la bandeja de un asesor
            </DialogDescription>
          </div>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div>
            <p className="mb-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Asesores actuales</p>
            <ul className="max-h-48 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
              {porAsesor.map((g) => (
                <li key={g.id} className="flex items-center justify-between gap-3 px-3 py-2">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-200">
                      {getInitials(g.nombre)}
                    </span>
                    <span className="truncate text-xs font-bold uppercase text-slate-700 dark:text-slate-200">{g.nombre}</span>
                    <EtiquetaVendedorVodafone id={g.id} />
                  </span>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-black tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {formato.format(g.cantidad)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Nuevo asesor</p>
            {cargando ? (
              <div className="h-11 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            ) : (
              <AsesorSelect value={nuevo} opciones={asesores} onChange={setNuevo} />
            )}
          </div>

          <p className="rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs font-medium text-slate-600 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-slate-300">
            {nuevo ? (
              <>
                Se reasignarán <b>{formato.format(aMover)}</b> registro{aMover === 1 ? "" : "s"} a <b className="uppercase">{nuevo.nombre}</b>.
                {yaSuyos > 0 && <> {formato.format(yaSuyos)} ya son suyos y se dejarán igual.</>} Conservan su estado y comentarios, la
                fecha de asignación pasa a ser hoy y se agrega una nota en el historial.
              </>
            ) : (
              "Elige el asesor que recibirá los registros seleccionados."
            )}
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
            disabled={!nuevo || aMover === 0 || guardando}
            className="flex h-10 items-center gap-2 rounded-full bg-[#004a99] px-4 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[#004a99]"
          >
            {guardando ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
            {guardando ? "Reasignando…" : `Reasignar ${formato.format(aMover)}`}
          </button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
