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
import { Loader2 } from "lucide-react";
import { BanoCard } from "./BanoCard";
import type { Bano } from "@/types/bano.types";

interface BanosModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  banos: Bano[];
  currentUserId?: string;
  currentUserName?: string;
  onBanoSelected?: (banoId: string) => Promise<void>;
}

export function BanosModal({
  open,
  onOpenChange,
  banos,
  currentUserId,
  currentUserName,
  onBanoSelected,
}: BanosModalProps) {
  const [selectedBanoId, setSelectedBanoId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // ✅ Los baños se actualizan en tiempo real vía WebSocket desde useBanos en el padre

  const selectedBano = banos.find((b) => b.id === selectedBanoId) ?? null;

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
      <DialogContent className="md:w-[60vh] md:max-w-[60vh] max-h-[80vh] overflow-y-auto [&::-webkit-scrollbar]:none [-ms-overflow-style:none] [scrollbar-width:none]">
        <DialogHeader>
          <DialogTitle>Selecciona un Baño</DialogTitle>
          <DialogDescription>
            Elige un baño disponible y presiona IR para iniciar el tiempo.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {banos.map((bano) => (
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

        {banos.length === 0 && (
          <div className="flex items-center justify-center min-h-32 text-center">
            <p className="text-slate-500">No hay baños en el sistema</p>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300">
            {selectedBano ? (
              <>
                <p className="font-bold">Baño seleccionado:</p>
                <p>{selectedBano.nombre}</p>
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
            className="w-full bg-teal-600 hover:bg-teal-700"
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
