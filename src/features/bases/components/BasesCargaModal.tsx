"use client";

import { FileSpreadsheet, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { ProgresoCarga } from "../types/bases.types";

type BasesCargaModalProps = {
  progreso: ProgresoCarga;
  onCancelar: () => void;
};

const formato = new Intl.NumberFormat("es-ES");

export function BasesCargaModal({ progreso, onCancelar }: BasesCargaModalProps) {
  const porcentaje = progreso.total > 0 ? Math.round((progreso.leidos / progreso.total) * 100) : 0;
  const leyendo = progreso.total === 0;

  return (
    <Dialog open onOpenChange={(open) => !open && onCancelar()}>
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        className="gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-md dark:bg-slate-900"
      >
        <header className="flex items-center gap-3 border-b border-slate-200 px-5 py-4 pr-12 dark:border-slate-800">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            <FileSpreadsheet size={18} />
          </div>
          <div className="min-w-0">
            <DialogTitle className="text-sm font-black text-slate-900 dark:text-white">Subiendo Archivo Excel</DialogTitle>
            <DialogDescription className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Procesando carga de base de datos
            </DialogDescription>
          </div>
        </header>

        <div className="space-y-4 px-5 py-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
                <FileSpreadsheet size={16} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-black text-slate-900 dark:text-white" title={progreso.nombreArchivo}>
                  {progreso.nombreArchivo}
                </p>
                <span className="mt-1 inline-flex rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[9px] font-black text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                  .{progreso.extension}
                </span>
              </div>
            </div>
            <span className="shrink-0 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-black tabular-nums text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              {porcentaje}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={porcentaje}
            className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-[width] duration-200 ease-out"
              style={{ width: `${porcentaje}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="flex items-center gap-1.5 font-semibold text-slate-500 dark:text-slate-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              {progreso.fase === "verificando"
                ? "Comprobando números repetidos en la base…"
                : leyendo
                  ? "Leyendo archivo…"
                  : "Subiendo y procesando registros…"}
            </span>
            {!leyendo && (
              <span className="font-bold tabular-nums text-slate-700 dark:text-slate-200">
                {formato.format(progreso.leidos)} / {formato.format(progreso.total)} registros leídos
              </span>
            )}
          </div>
        </div>

        <footer className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/40">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <ShieldCheck size={13} />
            Proceso cifrado
          </span>
          <button
            type="button"
            onClick={onCancelar}
            className="h-9 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Cancelar
          </button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
