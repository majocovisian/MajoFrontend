"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { FileDown, FolderOpen, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  elegirUbicacion,
  exportarExcelBase,
  nombreConExtension,
  nombrePorDefecto,
  puedeElegirUbicacion,
  type DestinoArchivo,
} from "../lib/exportarExcelBase";
import type { EstadoBase, RegistroBase } from "../types/bases.types";

type BasesExportarModalProps = {
  todos: RegistroBase[];
  filtrados: RegistroBase[];
  estados: EstadoBase[];
  onClose: () => void;
};

const formato = new Intl.NumberFormat("es-ES");

const INPUT_CLASS =
  "h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 placeholder:font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white";

export function BasesExportarModal({ todos, filtrados, estados, onClose }: BasesExportarModalProps) {
  const hayFiltro = filtrados.length !== todos.length;
  const [alcance, setAlcance] = useState<"todos" | "filtrados">(hayFiltro ? "filtrados" : "todos");
  const [nombre, setNombre] = useState(nombrePorDefecto);
  const [destino, setDestino] = useState<DestinoArchivo | null>(null);
  const [exportando, setExportando] = useState(false);
  const soportaExaminar = puedeElegirUbicacion();
  const registros = alcance === "todos" ? todos : filtrados;

  const examinar = async () => {
    try {
      const elegido = await elegirUbicacion(nombre);
      if (!elegido) return;
      setDestino(elegido);
      setNombre(elegido.name.replace(/\.xlsx$/i, ""));
    } catch {
      toast.error("No se pudo abrir el selector de ubicación.");
    }
  };

  const exportar = async (e: FormEvent) => {
    e.preventDefault();
    if (registros.length === 0) return;
    setExportando(true);
    try {
      const archivo = await exportarExcelBase(registros, estados, nombre, destino);
      toast.success(`Se exportaron ${formato.format(registros.length)} registros en ${archivo}`);
      onClose();
    } catch {
      toast.error("No se pudo exportar el archivo.");
    } finally {
      setExportando(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !exportando && onClose()}>
      <DialogContent className="gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-lg dark:bg-slate-900">
        <header className="flex items-center gap-3 border-b border-slate-200 px-5 py-4 pr-12 dark:border-slate-800">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            <FileDown size={18} />
          </div>
          <div className="min-w-0">
            <DialogTitle className="text-sm font-black text-slate-900 dark:text-white">Exportar Excel</DialogTitle>
            <DialogDescription className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Descarga los registros de la base en un archivo .xlsx
            </DialogDescription>
          </div>
        </header>

        <form onSubmit={exportar}>
          <div className="space-y-5 px-5 py-5">
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 dark:border-emerald-500/30 dark:bg-emerald-500/10">
              <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">Registros a exportar</span>
              <span className="text-2xl font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                {formato.format(registros.length)}
              </span>
            </div>

            {hayFiltro && (
              <div className="grid grid-cols-2 gap-2">
                <OpcionAlcance
                  activa={alcance === "filtrados"}
                  titulo="Solo filtrados"
                  detalle={`${formato.format(filtrados.length)} con la búsqueda y filtro actuales`}
                  onClick={() => setAlcance("filtrados")}
                />
                <OpcionAlcance
                  activa={alcance === "todos"}
                  titulo="Toda la base"
                  detalle={`${formato.format(todos.length)} registros cargados`}
                  onClick={() => setAlcance("todos")}
                />
              </div>
            )}

            <label className="block">
              <span className="mb-1.5 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Nombre del archivo
              </span>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    value={nombre}
                    onChange={(e) => {
                      setNombre(e.target.value);
                      setDestino(null);
                    }}
                    maxLength={120}
                    required
                    className={cn(INPUT_CLASS, "pr-14")}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">
                    .xlsx
                  </span>
                </div>
                <button
                  type="button"
                  onClick={examinar}
                  disabled={!soportaExaminar || exportando}
                  title={soportaExaminar ? "Elegir carpeta y nombre" : "Tu navegador no permite elegir la carpeta"}
                  className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <FolderOpen size={14} />
                  Examinar
                </button>
              </div>
            </label>

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-700 dark:bg-slate-800/60">
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Se guardará en</p>
              <p className="mt-1 flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
                <FolderOpen size={14} className="shrink-0 text-[#0061bd] dark:text-blue-300" />
                {destino ? (
                  <span className="truncate">
                    Ubicación elegida · <b>{destino.name}</b>
                  </span>
                ) : (
                  <span className="truncate">
                    Descargas (por defecto) · <b>{nombreConExtension(nombre)}</b>
                  </span>
                )}
              </p>
              {!soportaExaminar && (
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Tu navegador no permite elegir la carpeta; el archivo irá a tu carpeta de descargas.
                </p>
              )}
            </div>
          </div>

          <footer className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/40">
            <button
              type="button"
              onClick={onClose}
              disabled={exportando}
              className="h-9 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={exportando || registros.length === 0}
              className="flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-black uppercase text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {exportando ? <Loader2 size={14} className="animate-spin" /> : <FileDown size={14} />}
              {exportando ? "Exportando…" : "Exportar"}
            </button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function OpcionAlcance({
  activa,
  titulo,
  detalle,
  onClick,
}: {
  activa: boolean;
  titulo: string;
  detalle: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className={cn(
        "rounded-xl border px-3 py-2.5 text-left transition-colors",
        activa
          ? "border-[#004a99] bg-[#004a99]/5 dark:border-blue-300/60 dark:bg-blue-300/10"
          : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800",
      )}
    >
      <span className="block text-xs font-black text-slate-900 dark:text-white">{titulo}</span>
      <span className="mt-0.5 block text-[11px] font-medium text-slate-500 dark:text-slate-400">{detalle}</span>
    </button>
  );
}
