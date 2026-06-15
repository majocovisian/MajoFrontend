"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { BanoCard } from "./BanoCard";
import type { Bano } from "@/types/bano.types";

interface BanosModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  banos: Bano[];
  currentUserName?: string;
  onBanoSelected?: (bano: Bano) => void;
}

export function BanosModal({
  open,
  onOpenChange,
  banos,
  currentUserName,
  onBanoSelected,
}: BanosModalProps) {
  const [selectedBanoId, setSelectedBanoId] = useState<string | null>(null);

  const selectedBano = banos.find((b) => b.id === selectedBanoId) ?? null;

  const handleSelect = (bano: Bano) => {
    if (bano.estado === "desocupado") {
      setSelectedBanoId(bano.id);
    }
  };

  const handleConfirm = () => {
    if (!selectedBano) return;
    onBanoSelected?.(selectedBano);
    setSelectedBanoId(null);
    onOpenChange(false);
  };

  const availableBanos = banos.filter((b) => b.estado === "desocupado");

  return (
    <Dialog open={open} onOpenChange={(value) => {
      if (!value) {
        setSelectedBanoId(null);
      }
      onOpenChange(value);
    }}>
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
                <p className="text-xs text-slate-500 dark:text-slate-400">{selectedBano.piso !== undefined ? `Piso ${selectedBano.piso}` : "Sin piso"}</p>
              </>
            ) : (
              <p>Selecciona un baño desocupado para habilitar el botón IR.</p>
            )}
          </div>

          <Button
            onClick={handleConfirm}
            disabled={!selectedBano}
            className="w-full bg-teal-600 hover:bg-teal-700"
          >
            IR
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
