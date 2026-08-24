"use client";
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle size={20} />
            Eliminar baño
          </DialogTitle>
          <DialogDescription>
            Esta acción es permanente y no se puede deshacer.
          </DialogDescription>
        </DialogHeader>

        {bano && (
          <div className="space-y-4">
            <div className="rounded-md border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/20">
              <p className="text-sm font-black uppercase text-red-700 dark:text-red-400">
                {bano.nombre}
              </p>
              <p className="mt-1 text-xs font-semibold text-red-600/80 dark:text-red-400/80">
                Piso {bano.piso ?? "—"} · Estado: {bano.estado}
              </p>
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              ¿Estás seguro de que deseas eliminar este baño? También se
              eliminará su historial de turnos.
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={onClose}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button
                className="flex-1 bg-red-600 text-white hover:bg-red-700"
                onClick={handleConfirm}
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 size={14} />
                )}
                Eliminar
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}