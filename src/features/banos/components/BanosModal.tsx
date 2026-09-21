// src/features/banos/components/BanosModal.tsx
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
import { CheckCircle2, Loader2, MapPin } from "lucide-react";
import { BanoCard } from "./BanoCard";
import type { Bano } from "@/types/bano.types";

interface BanosModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  banos: Bano[];
  currentUserId?: string;
  currentUserName?: string;
  onBanoSelected?: (banoId: string) => Promise<void>;
  /** Admin: sin límite de tiempo, solo cambia el texto informativo del modal. */
  unlimitedTime?: boolean;
}

export function BanosModal({
  open,
  onOpenChange,
  banos,
  currentUserId,
  currentUserName,
  onBanoSelected,
  unlimitedTime = false,
}: BanosModalProps) {
  const [selectedBanoId, setSelectedBanoId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const banosActivos = banos.filter((bano) => bano.estado !== "inactivo");
  const selectedBano = banosActivos.find((b) => b.id === selectedBanoId) ?? null;

  const handleSelect = (bano: Bano) => {
    if (bano.estado === "disponible") {
      setSelectedBanoId(bano.id);
    }
  };

  const handleConfirm = async () => {
    if (!selectedBano || !onBanoSelected) return;
    setIsProcessing(true);
    try {
      await onBanoSelected(selectedBano.id);
      setSelectedBanoId(null);
      onOpenChange(false);
    } catch (error) {
      console.error("Error al ocupar baño:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleOpenChange = (value: boolean) => {
    if (!value && !isProcessing) {
      setSelectedBanoId(null);
    }
    onOpenChange(value);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="!w-[92vw] !max-w-6xl max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-7 lg:p-8 [&::-webkit-scrollbar]:none [-ms-overflow-style:none] [scrollbar-width:none]">
        <DialogHeader className="border-b border-slate-200 pb-5 text-left dark:border-slate-800">
          <DialogTitle className="flex items-center gap-2 text-2xl font-black text-slate-900 dark:text-white">
            <MapPin className="h-6 w-6 text-teal-600" />
            Selecciona un baño
          </DialogTitle>
          <DialogDescription>
            {unlimitedTime
              ? "Elige una opción disponible. Como administrador, tu tiempo de uso es ilimitado."
              : "Elige una opción disponible para iniciar tu tiempo de uso."}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {banosActivos.map((bano) => (
            <BanoCard
              key={bano.id}
              bano={bano}
              role="empleado"
              currentUserId={currentUserId}
              currentUserName={currentUserName}
              hideActions
              selectable
              isSelected={selectedBanoId === bano.id}
              onSelect={() => handleSelect(bano)}
            />
          ))}
        </div>

        {banosActivos.length === 0 && (
          <div className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 text-center dark:border-slate-700 dark:bg-slate-950/50">
            <p className="text-slate-500">No hay baños activos disponibles</p>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-5 dark:border-slate-800 lg:flex-row lg:items-center">
          <div className="min-h-14 flex-1 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300">
            {selectedBano ? (
              <>
                <p className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  Baño seleccionado: {selectedBano.nombre}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedBano.piso ? `Piso ${selectedBano.piso}` : "Sin piso"}
                </p>
              </>
            ) : (
              <p>Selecciona un baño disponible para habilitar el botón IR.</p>
            )}
          </div>

          <Button
            onClick={handleConfirm}
            disabled={!selectedBano || isProcessing}
            className="h-12 w-full bg-teal-600 text-base font-bold text-white hover:bg-teal-700 lg:w-56"
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Ocupando...
              </>
            ) : (
              "IR"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
