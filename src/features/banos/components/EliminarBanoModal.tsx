"use client";

import { useState } from "react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Bano } from "@/types/bano.types";

interface Props {
  bano: Bano | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (banoId: string) => Promise<void>;
}

export function EliminarBanoModal({ bano, isOpen, onClose, onConfirm }: Props) {
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    if (!bano) return;
    setIsLoading(true);
    try {
      await onConfirm(bano.id);
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(v) => !v && !isLoading && onClose()}>
      <DialogContent className="border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 !w-[min(480px,calc(100vw-2rem))] !max-w-[min(480px,calc(100vw-2rem))] overflow-hidden rounded-md p-0 sm:!max-w-[min(480px,calc(100vw-2rem))]">
        <DialogHeader className="border-b border-red-100 bg-red-50 px-6 py-4 text-left dark:border-red-900/40 dark:bg-red-950/30">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-red-700 dark:text-red-400">
            <Trash2 size={20} />
            Desactivar baño
          </DialogTitle>
          <DialogDescription className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Esta acción marcará el baño como inactivo y no aparecerá en la lista de disponibles.
          </DialogDescription>
        </DialogHeader>

        {bano && (
          <div className="space-y-3 p-6">
            <div className="rounded-md border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Baño a desactivar
              </p>
              <h3 className="mt-1 text-base font-black uppercase text-slate-900 dark:text-white">
                {bano.nombre}
              </h3>
            </div>
            <div className="flex items-start gap-2 rounded-md border border-red-100 bg-red-50 p-3 text-sm font-semibold text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <p>
                ¿Seguro que deseas desactivarlo? El historial de turnos se conservará y podrás reactivarlo cuando lo necesites.
              </p>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <Button
            variant="outline"
            className="rounded-md font-bold"
            onClick={onClose}
            disabled={isLoading}
          >
            Volver
          </Button>
          <Button
            className="rounded-md bg-red-600 font-black uppercase text-white hover:bg-red-700 flex items-center gap-2"
            onClick={handleConfirm}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Desactivar"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
