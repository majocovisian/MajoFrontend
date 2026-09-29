"use client";
import * as React from "react";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { urlArchivo } from "../services/tareasService";
import type { Tarea } from "@/types/tarea.types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  tarea: Tarea | null;
  onApprove: (comentario: string) => void;
  onReturn: (comentario: string) => void;
}

export function TareaReviewModal({
  isOpen,
  onClose,
  tarea,
  onApprove,
  onReturn,
}: Props) {
  const [comentario, setComentario] = React.useState("");

  const resetAndClose = () => {
    setComentario("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && resetAndClose()}>
      <DialogContent className="border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 w-[min(980px,calc(100vw-2rem))]! max-w-[min(1080px,calc(100vw-2rem))]! overflow-hidden rounded-md p-0 sm:max-w-[min(780px,calc(100vw-2rem))]!">
        <DialogHeader className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-left dark:border-slate-800 dark:bg-slate-950/60">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-[#004a99] dark:text-white">
            <CheckCircle2 size={20} />
            Revisión de entrega
          </DialogTitle>
          <DialogDescription>
            Aprueba la tarea si la evidencia cumple, o devuélvela con
            observaciones claras.
          </DialogDescription>
        </DialogHeader>

        {tarea && (
          <div className="grid max-h-[70vh] gap-4 overflow-y-auto p-6 lg:grid-cols-[1fr_280px]">
            <section className="space-y-4">
              <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                <h3 className="text-base font-black uppercase text-slate-900 dark:text-white">
                  {tarea.titulo}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {tarea.comentarioEntrega || "Sin comentario de entrega."}
                </p>
              </div>
              <div>
                <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Mensaje para el responsable
                </p>
                <Textarea
                  value={comentario}
                  onChange={(event) => setComentario(event.target.value)}
                  className="min-h-36"
                  placeholder="Escribe aprobación, observaciones o lo que debe corregir."
                />
              </div>
            </section>

            <aside className="space-y-3 rounded-md border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Evidencias
              </p>
              {(tarea.evidencias ?? []).length === 0 ? (
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                  Sin archivos adjuntos.
                </p>
              ) : (
                (tarea.evidencias ?? []).map((evidencia) => {
                  const url = urlArchivo(evidencia.url);
                  return (
                    <div
                      key={evidencia.id}
                      className="rounded-md border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950"
                    >
                      <div className="flex items-start gap-2">
                        <FileText
                          size={16}
                          className="mt-0.5 shrink-0 text-[#004a99]"
                        />
                        {url ? (
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group min-w-0 flex-1"
                            title="Abrir en nueva pestaña"
                          >
                            <p className="truncate text-xs font-black text-slate-900 group-hover:text-[#004a99] group-hover:underline dark:text-white">
                              <ExternalLink size={11} className="mr-1 inline" />
                              {evidencia.nombre}
                            </p>
                            <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                              {evidencia.tipo} · {evidencia.peso} · clic para
                              ver
                            </p>
                          </a>
                        ) : (
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-black text-slate-900 dark:text-white">
                              {evidencia.nombre}
                            </p>
                            <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                              {evidencia.tipo} · {evidencia.peso}
                            </p>
                          </div>
                        )}
                        {url && (
                          <a
                            href={url}
                            download={evidencia.nombre}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-[#004a99] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950"
                            title="Descargar"
                          >
                            <Download size={14} />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </aside>
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <Button
            variant="outline"
            className="rounded-md font-bold"
            onClick={resetAndClose}
          >
            Cancelar
          </Button>
          <Button
            className="rounded-md bg-red-600 font-black uppercase text-white hover:bg-red-700"
            onClick={() => {
              onReturn(comentario);
              setComentario("");
            }}
            disabled={!comentario}
          >
            <RotateCcw size={15} />
            Devolver tarea
          </Button>
          <Button
            className="rounded-md bg-emerald-600 font-black uppercase text-white hover:bg-emerald-700"
            onClick={() => {
              onApprove(comentario);
              setComentario("");
            }}
          >
            <CheckCircle2 size={15} />
            Aprobar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
