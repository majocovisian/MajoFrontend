"use client";
import { Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Equipo } from "@/types/equipo.types";

interface Props {
  equipo: Equipo | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function EquipoDeleteConfirmModal({
  equipo,
  isOpen,
  onClose,
  onConfirm,
}: Props) {
  if (!equipo && !isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[min(520px,calc(100vw-2rem))]! max-w-[min(520px,calc(100vw-2rem))]! overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl sm:max-w-[min(520px,calc(100vw-2rem))]! dark:border-slate-700 dark:bg-slate-900">
        <DialogHeader className="border-b border-red-100 bg-red-50 px-6 py-4 text-left dark:border-red-900/30 dark:bg-red-950/20">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-red-700 dark:text-red-400">
            <Trash2 size={20} />
            Eliminar equipo
          </DialogTitle>
          <DialogDescription className="text-sm text-red-600/80 dark:text-red-300/70">
            Esta acción es irreversible y eliminará el equipo permanentemente.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6">
          {equipo ? (
            <>
              <h3 className="mt-1 text-base font-black uppercase text-slate-900 dark:text-white">
                {equipo.nombre || "Equipo sin nombre"}
              </h3>
              <div className="mt-4 flex gap-3 rounded-lg border border-red-100 bg-red-50 p-3 dark:border-red-900/30 dark:bg-red-950/20">
                <AlertTriangle
                  size={18}
                  className="shrink-0 text-red-600 dark:text-red-400"
                />
                <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                  ¿Seguro que deseas eliminar este equipo? Se perderán todos sus
                  datos asociados y no podrá recuperarse.
                </p>
              </div>
            </>
          ) : (
            <p className="py-4 text-center text-sm font-bold text-slate-500 dark:text-slate-400">
              No se pudo cargar la información del equipo a eliminar.
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
          <Button
            variant="outline"
            className="h-11 rounded-xl px-5 text-sm font-bold dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button
            className="h-11 rounded-xl bg-red-600 px-6 text-sm font-black uppercase text-white hover:bg-red-700 disabled:opacity-50 dark:bg-red-700 dark:hover:bg-red-800"
            onClick={onConfirm}
            disabled={!equipo}
          >
            <Trash2 size={16} className="mr-2" />
            Sí, eliminar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
