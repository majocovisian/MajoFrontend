// src/features/equipos/components/EquipoDeleteConfirmModal.tsx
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
  // ✅ PROTECCIÓN: Si no hay equipo, no renderizar nada para evitar confusión
  if (!equipo && !isOpen) return null;

  return (
    <Dialog
      open={isOpen}
      // ✅ PREVENIR CIERRE ACCIDENTAL EN ACCIONES DESTRUCTIVAS
      onOpenChange={(open) => !open && onClose()}
    >
      <DialogContent className="w-[min(520px,calc(100vw-2rem))]! max-w-[min(520px,calc(100vw-2rem))]! overflow-hidden rounded-md p-0 sm:max-w-[min(520px,calc(100vw-2rem))]!">
        <DialogHeader className="border-b border-red-100 bg-red-50 px-6 py-4 text-left dark:border-red-900/30 dark:bg-red-950/20">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-red-700 dark:text-red-400">
            <Trash2 size={20} />
            Eliminar equipo
          </DialogTitle>
          <DialogDescription className="text-red-600/80 dark:text-red-300/70">
            Esta acción es irreversible y eliminará el equipo permanentemente.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6">
          {/* ✅ FALLBACK SEGURO SI EQUIPO LLEGA VACÍO */}
          {equipo ? (
            <>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                {equipo.codigo || "CODIGO N/A"}
              </p>
              <h3 className="mt-1 text-base font-black uppercase text-slate-900 dark:text-white">
                {equipo.nombre || "Equipo sin nombre"}
              </h3>

              <div className="mt-4 flex gap-3 rounded-md border border-red-100 bg-red-50 p-3 dark:border-red-900/30 dark:bg-red-950/20">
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
            <p className="py-4 text-center text-sm font-bold text-slate-500">
              No se pudo cargar la información del equipo a eliminar.
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
          <Button
            variant="outline"
            className="rounded-md font-bold"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button
            className="rounded-md bg-red-600 font-black uppercase text-white hover:bg-red-700 disabled:opacity-50"
            onClick={onConfirm}
            // ✅ DESHABILITAR SI NO HAY EQUIPO PARA EVITAR LLAMADAS INVÁLIDAS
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
