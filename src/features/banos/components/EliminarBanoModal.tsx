"use client";
import { formatPiso } from "../hooks/usePlantas";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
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
    <Dialog open={isOpen} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <AlertTriangle size={20} />
            Desactivar baño
          </DialogTitle>
          <DialogDescription className="text-slate-500 dark:text-slate-400">
            El baño quedará marcado como inactivo y no aparecerá en la lista de
            disponibles. Podrás reactivarlo cuando lo necesites.
          </DialogDescription>
        </DialogHeader>
        {bano && (
          <div className="space-y-4">
            <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/20 p-4">
              <p className="text-sm font-black uppercase text-amber-700 dark:text-amber-400">
                {bano.nombre}
              </p>
              <p className="mt-1 text-xs font-semibold text-amber-600/80 dark:text-amber-400/80">
                {formatPiso(bano.piso) || "—"} · Estado: {bano.estado}
              </p>
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              ¿Estás seguro de que deseas desactivar este baño? El historial de
              turnos se conservará.
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="h-9 flex-1 rounded-full text-[10px] font-black uppercase text-slate-500 border-slate-200 hover:bg-slate-100 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
                onClick={onClose}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button
                className="h-9 flex-1 rounded-full bg-amber-600 text-[10px] font-black uppercase text-white hover:bg-amber-700"
                onClick={handleConfirm}
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 size={14} />
                )}
                Desactivar
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
