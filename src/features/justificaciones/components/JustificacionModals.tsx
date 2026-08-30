import * as React from "react";
import { Paperclip, Briefcase, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import type { Justificacion } from "@/types/justificacion.types";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  justificacion: Justificacion | null;
}

interface ApproveProps extends ModalProps {
  onConfirm: (comentario: string) => void;
}

interface RejectProps extends ModalProps {
  onConfirm: (motivo: string) => void;
}

export function JustificacionApproveModal({
  isOpen,
  onClose,
  justificacion,
  onConfirm,
}: ApproveProps) {
  const [comentario, setComentario] = React.useState("");

  React.useEffect(() => {
    if (isOpen) setComentario("");
  }, [isOpen, justificacion?.id]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-150 p-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-900 dark:border-slate-700">
        <DialogHeader className="p-6 pb-0 text-left">
          <DialogTitle
            className="text-xl font-bold text-left"
            style={{ color: "#00a65a" }}
          >
            Aprobar Justificación
          </DialogTitle>
          <DialogDescription className="sr-only">
            Formulario para aprobar justificación.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-6 text-left">
          {justificacion && (
            <>
              <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl flex items-center gap-4">
                <Avatar className="h-12 w-12 border-2 border-white dark:border-slate-700 shadow-sm">
                  <AvatarImage
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${justificacion.empleado}`}
                  />
                  <AvatarFallback>JP</AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white text-lg leading-tight">
                    {justificacion.empleado}
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-slate-400">
                    {justificacion.tipo}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase mb-1">
                    TIPO DE JUSTIFICACIÓN
                  </p>
                  <div className="flex items-center gap-2 text-blue-600 dark:text-blue-300 font-medium text-sm">
                    <Briefcase size={16} />
                    <span>{justificacion.tipo}</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase mb-1">
                    PERIODO SOLICITADO
                  </p>
                  <div className="flex items-center gap-2 text-blue-600 dark:text-blue-300 font-medium text-sm">
                    <Calendar size={16} />
                    <span>{justificacion.fechas}</span>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase mb-2">
                  MOTIVO / DESCRIPCIÓN
                </p>
                <p className="text-sm text-gray-600 dark:text-slate-300 italic border-l-4 border-blue-200 dark:border-blue-500/30 pl-3 py-1">
                  &ldquo;{justificacion.casoDetalle}&rdquo;
                </p>
              </div>

              <div>
                {justificacion.documento.tieneArchivo ? (
                  <span className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-300 font-medium text-sm bg-blue-50 dark:bg-blue-500/10 px-3 py-2 rounded-lg">
                    <Paperclip size={16} />
                    {justificacion.documento.originalName}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-slate-400 dark:text-slate-500 font-medium text-sm bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-lg">
                    <Paperclip size={16} />
                    Sin documento adjunto
                  </span>
                )}
              </div>

              <div>
                <Label
                  htmlFor="comentario"
                  className="text-sm font-semibold text-gray-700 dark:text-slate-200"
                >
                  Comentario del administrador{" "}
                  <span className="text-gray-400 dark:text-slate-500 font-normal">
                    (Opcional)
                  </span>
                </Label>
                <textarea
                  id="comentario"
                  className="w-full mt-2 min-h-25 p-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400 outline-none resize-none text-sm"
                  placeholder="Escribe un comentario o nota adicional..."
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                />
              </div>
            </>
          )}
        </div>

        <DialogFooter className="p-6 pt-0 bg-gray-50 dark:bg-slate-800/50 flex justify-end gap-3 rounded-b-2xl border-t border-gray-100 dark:border-slate-700 mt-4">
          <Button
            variant="ghost"
            className="rounded-lg font-semibold text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button
            className="rounded-lg font-bold bg-[#00a65a] hover:bg-[#008d4c] text-white px-6"
            onClick={() => onConfirm(comentario)}
          >
            Confirmar aprobación
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function JustificacionRejectModal({
  isOpen,
  onClose,
  justificacion,
  onConfirm,
}: RejectProps) {
  const [motivo, setMotivo] = React.useState("");

  React.useEffect(() => {
    if (isOpen) setMotivo("");
  }, [isOpen, justificacion?.id]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-150 p-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-900 dark:border-slate-700">
        <DialogHeader className="p-6 pb-0 text-left">
          <DialogTitle
            className="text-xl font-bold flex items-center gap-2 text-left"
            style={{ color: "#dd4b39" }}
          >
            <div
              className="text-xl font-bold text-left"
              style={{ backgroundColor: "#dd4b3920" }}
            >
            </div>
            Desaprobar Justificación
          </DialogTitle>
          <DialogDescription className="sr-only">
            Formulario para desaprobar justificación.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-6 text-left">
          {justificacion && (
            <>
              <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl flex items-center gap-4">
                <Avatar className="h-12 w-12 border-2 border-white dark:border-slate-700 shadow-sm">
                  <AvatarImage
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${justificacion.empleado}`}
                  />
                  <AvatarFallback>JP</AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white text-lg leading-tight">
                    {justificacion.empleado}
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-slate-400">
                    {justificacion.tipo}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase mb-1">
                    TIPO DE JUSTIFICACIÓN
                  </p>
                  <div className="flex items-center gap-2 text-blue-600 dark:text-blue-300 font-medium text-sm">
                    <Briefcase size={16} />
                    <span>{justificacion.tipo}</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase mb-1">
                    PERIODO SOLICITADO
                  </p>
                  <div className="flex items-center gap-2 text-blue-600 dark:text-blue-300 font-medium text-sm">
                    <Calendar size={16} />
                    <span>{justificacion.fechas}</span>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase mb-2">
                  MOTIVO / DESCRIPCIÓN
                </p>
                <p className="text-sm text-gray-600 dark:text-slate-300 italic border-l-4 border-blue-200 dark:border-blue-500/30 pl-3 py-1">
                  &ldquo;{justificacion.casoDetalle}&rdquo;
                </p>
              </div>

              <div>
                {justificacion.documento.tieneArchivo ? (
                  <span className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-300 font-medium text-sm bg-blue-50 dark:bg-blue-500/10 px-3 py-2 rounded-lg">
                    <Paperclip size={16} />
                    {justificacion.documento.originalName}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-slate-400 dark:text-slate-500 font-medium text-sm bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-lg">
                    <Paperclip size={16} />
                    Sin documento adjunto
                  </span>
                )}
              </div>

              <div>
                <Label
                  htmlFor="motivoRechazo"
                  className="text-sm font-semibold text-gray-700 dark:text-slate-200"
                >
                  Motivo de rechazo{" "}
                  <span style={{ color: "#dd4b39" }} className="font-bold">
                    *
                  </span>
                </Label>
                <textarea
                  id="motivoRechazo"
                  className="w-full mt-2 min-h-25 p-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:border-red-500 dark:focus:border-red-400 focus:ring-1 focus:ring-red-500 dark:focus:ring-red-400 outline-none resize-none text-sm"
                  placeholder="Explique detalladamente la razón por la cual no se acepta esta justificación..."
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                />
              </div>
            </>
          )}
        </div>

        <DialogFooter className="p-6 pt-0 bg-gray-50 dark:bg-slate-800/50 flex justify-end gap-3 rounded-b-2xl border-t border-gray-100 dark:border-slate-700 mt-4">
          <Button
            variant="ghost"
            className="rounded-lg font-semibold text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button
            className="rounded-lg font-bold bg-[#dd4b39] hover:bg-[#c9302c] text-white px-6 disabled:opacity-50"
            onClick={() => onConfirm(motivo)}
            disabled={!motivo.trim()}
          >
            Confirmar rechazo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
