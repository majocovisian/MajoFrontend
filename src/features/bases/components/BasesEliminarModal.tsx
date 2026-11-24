"use client";

import { Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { RegistroBase } from "../types/bases.types";

type BasesEliminarModalProps = {
  registro: RegistroBase;
  onConfirmar: () => void;
  onClose: () => void;
};

export function BasesEliminarModal({ registro, onConfirmar, onClose }: BasesEliminarModalProps) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-md dark:bg-slate-900">
        <div className="flex flex-col items-center px-6 pb-5 pt-7 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
            <Trash2 size={22} />
          </span>
          <DialogTitle className="mt-4 text-base font-black text-slate-900 dark:text-white">¿Eliminar este registro?</DialogTitle>
          <DialogDescription className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Se quitará de la base cargada. Esta acción no se puede deshacer.
          </DialogDescription>

          <dl className="mt-4 w-full space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs dark:border-slate-700 dark:bg-slate-800/60">
            <Dato etiqueta="Nombre" valor={registro.nombre} />
            <Dato etiqueta="DNI" valor={registro.dni} />
            <Dato etiqueta="Número" valor={registro.numero} />
          </dl>
        </div>

        <footer className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/40">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirmar();
              onClose();
            }}
            className="flex h-9 items-center gap-1.5 rounded-xl bg-rose-600 px-4 text-xs font-black uppercase text-white shadow-sm transition-colors hover:bg-rose-700"
          >
            <Trash2 size={14} />
            Eliminar
          </button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex gap-2">
      <dt className="w-16 shrink-0 font-bold uppercase text-slate-400">{etiqueta}</dt>
      <dd className="min-w-0 truncate font-semibold text-slate-800 dark:text-slate-100">{valor || "—"}</dd>
    </div>
  );
}
