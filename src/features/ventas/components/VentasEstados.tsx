"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Loader2, Palette, Plus, SquarePen, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { textoSobre } from "@/features/bases/lib/coloresEstado";
import { mensajeError } from "@/features/bases/services/basesService";
import { cn } from "@/lib/utils";
import { ventasService, type EstadoCatalogo } from "../services/ventasService";
import { EstadoFormModal } from "./EstadoFormModal";

const HEAD_CLASS = "px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400";

export function VentasEstados() {
  const [estados, setEstados] = useState<EstadoCatalogo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editando, setEditando] = useState<EstadoCatalogo | "nuevo" | null>(null);
  const [ocupado, setOcupado] = useState<number | null>(null);
  const [eliminando, setEliminando] = useState<EstadoCatalogo | null>(null);

  const cargar = useCallback(async () => {
    try {
      setEstados(await ventasService.catalogoEstados());
      setError(null);
    } catch (e) {
      setError(mensajeError(e, "No se pudo cargar el catálogo de estados."));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const ejecutar = async (id: number, accion: () => Promise<void>, exito: string) => {
    setOcupado(id);
    try {
      await accion();
      toast.success(exito);
      await cargar();
    } catch (e) {
      toast.error(mensajeError(e, "No se pudo completar la acción."));
    } finally {
      setOcupado(null);
    }
  };

  const mover = (indice: number, direccion: -1 | 1) => {
    const destino = indice + direccion;
    if (destino < 0 || destino >= estados.length) return;
    const nuevos = [...estados];
    [nuevos[indice], nuevos[destino]] = [nuevos[destino], nuevos[indice]];
    setEstados(nuevos.map((e, i) => ({ ...e, orden: i + 1 })));
    void ejecutar(nuevos[destino].id, () => ventasService.ordenarEstados(nuevos.map((e) => e.id)), "Orden actualizado");
  };

  const activos = estados.filter((e) => e.activo).length;

  return (
    <section className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <header className="flex flex-col gap-4 border-b border-slate-200 px-5 py-5 md:flex-row md:items-center md:justify-between dark:border-slate-800">
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#004a99]/10 text-[#004a99] dark:bg-blue-300/10 dark:text-blue-200">
            <Palette size={20} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">Catálogo</p>
            <div className="mt-1 flex items-center gap-2">
              <h2 className="text-xl font-black uppercase leading-none tracking-tight text-slate-900 dark:text-white">Estados de base</h2>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-black tabular-nums text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {activos} activos
              </span>
              {cargando && <Loader2 size={14} className="animate-spin text-[#0061bd]" aria-label="Cargando" />}
            </div>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
              Nombre, color y orden con que aparecen los estados en todo el sistema
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setEditando("nuevo")}
          className="flex h-10 items-center gap-2 self-start rounded-full bg-[#004a99] px-4 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd] md:self-auto"
        >
          <Plus size={14} />
          Nuevo estado
        </button>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/50">
            <tr className="border-b border-slate-200 dark:border-slate-700">
              <th className={cn(HEAD_CLASS, "w-24 pl-5")}>Orden</th>
              <th className={HEAD_CLASS}>Estado</th>
              <th className={HEAD_CLASS}>Color</th>
              <th className={cn(HEAD_CLASS, "text-center")}>Registros</th>
              <th className={cn(HEAD_CLASS, "text-center")}>Activo</th>
              <th className={cn(HEAD_CLASS, "pr-5 text-right")}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {estados.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm font-medium text-slate-400 dark:text-slate-500">
                  {error ?? (cargando ? "Cargando estados…" : "Aún no hay estados en el catálogo.")}
                </td>
              </tr>
            ) : (
              estados.map((estado, indice) => (
                <tr
                  key={estado.id}
                  className={cn(
                    "border-b border-slate-100 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50",
                    !estado.activo && "opacity-60",
                  )}
                >
                  <td className="py-3 pl-5">
                    <div className="flex items-center gap-1">
                      <span className="w-5 text-center font-black tabular-nums text-slate-400">{estado.orden}</span>
                      <BotonIcono label="Subir" disabled={indice === 0 || ocupado !== null} onClick={() => mover(indice, -1)}>
                        <ArrowUp size={13} />
                      </BotonIcono>
                      <BotonIcono label="Bajar" disabled={indice === estados.length - 1 || ocupado !== null} onClick={() => mover(indice, 1)}>
                        <ArrowDown size={13} />
                      </BotonIcono>
                    </div>
                  </td>
                  <td className="px-4">
                    <span
                      className="inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide"
                      style={{ backgroundColor: estado.color, borderColor: estado.color, color: textoSobre(estado.color) }}
                    >
                      {estado.nombre}
                    </span>
                  </td>
                  <td className="px-4">
                    <span className="flex items-center gap-2 font-mono font-bold text-slate-600 dark:text-slate-300">
                      <span className="h-4 w-4 rounded ring-1 ring-black/10" style={{ backgroundColor: estado.color }} />
                      {estado.color}
                    </span>
                  </td>
                  <td className="px-4 text-center font-black tabular-nums text-slate-700 dark:text-slate-200">{estado.registros}</td>
                  <td className="px-4 text-center">
                    <Switch
                      checked={estado.activo}
                      disabled={ocupado !== null}
                      aria-label={estado.activo ? `Desactivar ${estado.nombre}` : `Activar ${estado.nombre}`}
                      onCheckedChange={(activo) =>
                        void ejecutar(
                          estado.id,
                          () => ventasService.actualizarEstado(estado.id, { activo }),
                          activo ? `${estado.nombre} activado` : `${estado.nombre} desactivado`,
                        )
                      }
                    />
                  </td>
                  <td className="py-3 pr-5">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditando(estado)}
                        className="flex h-8 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-slate-600 transition-colors hover:border-amber-500 hover:bg-amber-500 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        <SquarePen size={14} />
                        Editar
                      </button>
                      <button
                        type="button"
                        disabled={estado.registros > 0 || ocupado !== null}
                        title={estado.registros > 0 ? "Tiene registros asociados: desactívalo en su lugar" : "Eliminar"}
                        onClick={() => setEliminando(estado)}
                        className="flex h-8 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-rose-600 transition-colors hover:border-rose-500 hover:bg-rose-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-rose-600 dark:border-slate-700 dark:bg-slate-800 dark:text-rose-300"
                      >
                        <Trash2 size={14} />
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="border-t border-slate-200 px-5 py-3 text-[11px] font-medium text-slate-400 dark:border-slate-800">
        Un estado desactivado deja de aparecer en los selectores, pero los registros que ya lo tienen lo conservan. Solo se puede
        eliminar un estado sin registros.
      </p>

      {eliminando && (
        <Dialog open onOpenChange={(open) => !open && ocupado === null && setEliminando(null)}>
          <DialogContent className="gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-md dark:bg-slate-900">
            <div className="flex flex-col items-center px-6 pb-5 pt-7 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                <Trash2 size={22} />
              </span>
              <DialogTitle className="mt-4 text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">
                ¿Eliminar este estado?
              </DialogTitle>
              <DialogDescription className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                Se quitará del catálogo. Esta acción no se puede deshacer.
              </DialogDescription>
              <span
                className="mt-4 inline-flex rounded-full border px-3 py-1 text-[11px] font-black uppercase"
                style={{ backgroundColor: eliminando.color, borderColor: eliminando.color, color: textoSobre(eliminando.color) }}
              >
                {eliminando.nombre}
              </span>
            </div>
            <footer className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setEliminando(null)}
                disabled={ocupado !== null}
                className="flex h-10 items-center rounded-full border border-slate-200 bg-white px-4 text-[11px] font-black uppercase text-slate-600 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={ocupado !== null}
                onClick={async () => {
                  await ejecutar(eliminando.id, () => ventasService.eliminarEstado(eliminando.id), `${eliminando.nombre} eliminado`);
                  setEliminando(null);
                }}
                className="flex h-10 items-center gap-2 rounded-full bg-rose-600 px-4 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-rose-700 disabled:opacity-60"
              >
                {ocupado !== null ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                Eliminar estado
              </button>
            </footer>
          </DialogContent>
        </Dialog>
      )}

      {editando && (
        <EstadoFormModal
          estado={editando === "nuevo" ? null : editando}
          onClose={() => setEditando(null)}
          onGuardado={() => {
            toast.success(editando === "nuevo" ? "Estado creado" : "Estado actualizado");
            void cargar();
          }}
        />
      )}
    </section>
  );
}

function BotonIcono({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
    >
      {children}
    </button>
  );
}
