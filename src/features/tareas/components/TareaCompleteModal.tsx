"use client";

import * as React from "react";
import { FileUp, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Tarea } from "@/types/tarea.types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  tarea: Tarea | null;
  onConfirm: (comentario: string, evidenciaNombre: string) => void;
}

export function TareaCompleteModal({ isOpen, onClose, tarea, onConfirm }: Props) {
  const [comentario, setComentario] = React.useState("");
  const [evidenciaNombre, setEvidenciaNombre] = React.useState("");

  const resetAndClose = () => {
    setComentario("");
    setEvidenciaNombre("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && resetAndClose()}>
      <DialogContent className="!w-[min(680px,calc(100vw-2rem))] !max-w-[min(680px,calc(100vw-2rem))] overflow-hidden rounded-md p-0 sm:!max-w-[min(680px,calc(100vw-2rem))]">
        <DialogHeader className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-left dark:border-slate-800 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-[#004a99]">
            <FileUp size={20} />
            Enviar tarea
          </DialogTitle>
          <DialogDescription>
            Adjunta la evidencia y describe el resultado para que supervisor o admin puedan revisar.
          </DialogDescription>
        </DialogHeader>

        {tarea && (
          <div className="space-y-5 p-6">
            <div className="rounded-md border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{tarea.id}</p>
              <h3 className="mt-1 text-base font-black uppercase text-slate-900 dark:text-white">
                {tarea.titulo}
              </h3>
              <p className="mt-2 text-sm font-medium leading-6 text-slate-600 dark:text-slate-300">
                {tarea.entregableEsperado}
              </p>
            </div>

            <div>
              <Label className="mb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                Archivo o evidencia
              </Label>
              <Input
                value={evidenciaNombre}
                onChange={(event) => setEvidenciaNombre(event.target.value)}
                placeholder="Ej. Reporte_Final.pdf, Evidencia.xlsx, Captura.png"
              />
            </div>

            <div>
              <Label className="mb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                Comentario de entrega
              </Label>
              <Textarea
                value={comentario}
                onChange={(event) => setComentario(event.target.value)}
                className="min-h-32"
                placeholder="Resume qué se completó, qué contiene la evidencia y si queda alguna observación."
              />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
          <Button variant="outline" className="rounded-md font-bold" onClick={resetAndClose}>
            Cancelar
          </Button>
          <Button
            className="rounded-md bg-emerald-600 font-black uppercase text-white hover:bg-emerald-700"
            onClick={() => {
              onConfirm(comentario, evidenciaNombre);
              setComentario("");
              setEvidenciaNombre("");
            }}
            disabled={!comentario || !evidenciaNombre}
          >
            <Send size={15} />
            Enviar a revisión
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
