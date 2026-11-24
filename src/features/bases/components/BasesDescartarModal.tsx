"use client";

import { Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

type BasesDescartarModalProps = {
  cantidad: number;
  onConfirmar: () => void;
  onClose: () => void;
};

const formato = new Intl.NumberFormat("es-ES");

export function BasesDescartarModal({ cantidad, onConfirmar, onClose }: BasesDescartarModalProps) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-md dark:bg-slate-900">
        <div className="flex flex-col items-center px-6 pb-5 pt-7 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
            <Trash2 size={22} />
          </span>
          <DialogTitle className="mt-4 text-base font-black text-slate-900 dark:text-white">¿Descartar la base cargada?</DialogTitle>
          <DialogDescription className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Se quitarán los <b>{formato.format(cantidad)}</b> registros sin asignar de la tabla y del navegador. Los registros ya
            asignados siguen guardados en la base de datos. Esta acción no se puede deshacer.
          </DialogDescription>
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
            Descartar
          </button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
