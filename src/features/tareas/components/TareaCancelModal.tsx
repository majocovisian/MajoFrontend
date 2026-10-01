"use client";

import { Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Tarea } from "@/types/tarea.types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  tarea: Tarea | null;
  onConfirm: () => void;
}

export function TareaCancelModal({ isOpen, onClose, tarea, onConfirm }: Props) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 !w-[min(520px,calc(100vw-2rem))] !max-w-[min(520px,calc(100vw-2rem))] overflow-hidden rounded-md p-0 sm:!max-w-[min(520px,calc(100vw-2rem))]">
        <DialogHeader className="border-b border-amber-100 bg-amber-50 px-6 py-4 text-left dark:border-amber-900/40 dark:bg-amber-950/20">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-amber-700 dark:text-amber-400">
            <Ban size={20} />
            Cancelar tarea
          </DialogTitle>
          <DialogDescription>
            La tarea dejará de estar activa y pasará a estado cancelada.
          </DialogDescription>
        </DialogHeader>

        {tarea && (
          <div className="p-6">
            <h3 className="text-base font-black uppercase text-slate-900 dark:text-white">
              {tarea.titulo}
            </h3>
            <p className="mt-3 rounded-md border border-amber-100 bg-amber-50 p-3 text-sm font-semibold text-amber-700 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-400">
              ¿Seguro que deseas cancelar esta tarea?
            </p>
          </div>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <Button variant="outline" className="rounded-md font-bold" onClick={onClose}>
            Volver
          </Button>
          <Button
            className="rounded-md bg-amber-600 font-black uppercase text-white hover:bg-amber-700"
            onClick={onConfirm}
          >
            Sí, cancelar tarea
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
