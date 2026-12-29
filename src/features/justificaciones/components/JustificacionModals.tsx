import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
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
      <DialogContent className="sm:max-w-150 p-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <DialogHeader className="p-6 pb-0 text-left">
          <DialogTitle className="text-xl font-bold text-left text-emerald-600 dark:text-emerald-400">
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
                  <h4 className="font-bold text-slate-900 dark:text-white text-lg leading-tight">
                    {justificacion.empleado}
                  </h4>
                  <EtiquetaVendedorVodafone id={justificacion.empleadoId} />
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {justificacion.tipo}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase mb-1">
                    TIPO DE JUSTIFICACIÓN
                  </p>
                  <div className="flex items-center gap-2 text-[#004a99] dark:text-[#5C9DFF] font-medium text-sm">
                    <Briefcase size={16} />
                    <span>{justificacion.tipo}</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase mb-1">
                    PERIODO SOLICITADO
                  </p>
                  <div className="flex items-center gap-2 text-[#004a99] dark:text-[#5C9DFF] font-medium text-sm">
                    <Calendar size={16} />
                    <span>{justificacion.fechas}</span>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase mb-2">
                  MOTIVO / DESCRIPCIÓN
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 italic border-l-4 border-[#004a99]/20 dark:border-[#5C9DFF]/30 pl-3 py-1">
                  &ldquo;{justificacion.casoDetalle}&rdquo;
                </p>
              </div>

              <div>
                {justificacion.documento.tieneArchivo ? (
                  <span className="inline-flex items-center gap-2 text-[#004a99] dark:text-[#5C9DFF] font-medium text-sm bg-[#004a99]/10 dark:bg-[#5C9DFF]/20 px-3 py-2 rounded-lg">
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
                  className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Comentario del administrador{" "}
                  <span className="text-slate-400 dark:text-slate-500 font-normal">
                    (Opcional)
                  </span>
                </Label>
                <textarea
                  id="comentario"
                  className="w-full mt-2 min-h-25 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#0061bd] focus:ring-1 focus:ring-[#0061bd] outline-none resize-none text-sm"
                  placeholder="Escribe un comentario o nota adicional..."
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                />
              </div>
            </>
          )}
        </div>

        <DialogFooter className="p-6 pt-0 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3 rounded-b-2xl border-t border-slate-100 dark:border-slate-700 mt-4">
          <Button
            variant="ghost"
            className="h-11 rounded-xl px-5 font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button
            className="h-11 rounded-xl px-6 font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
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
      <DialogContent className="sm:max-w-150 p-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <DialogHeader className="p-6 pb-0 text-left">
          <DialogTitle className="text-xl font-bold flex items-center gap-2 text-left text-red-600 dark:text-red-400">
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
                  <h4 className="font-bold text-slate-900 dark:text-white text-lg leading-tight">
                    {justificacion.empleado}
                  </h4>
                  <EtiquetaVendedorVodafone id={justificacion.empleadoId} />
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {justificacion.tipo}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase mb-1">
                    TIPO DE JUSTIFICACIÓN
                  </p>
                  <div className="flex items-center gap-2 text-[#004a99] dark:text-[#5C9DFF] font-medium text-sm">
                    <Briefcase size={16} />
                    <span>{justificacion.tipo}</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase mb-1">
                    PERIODO SOLICITADO
                  </p>
                  <div className="flex items-center gap-2 text-[#004a99] dark:text-[#5C9DFF] font-medium text-sm">
                    <Calendar size={16} />
                    <span>{justificacion.fechas}</span>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase mb-2">
                  MOTIVO / DESCRIPCIÓN
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 italic border-l-4 border-[#004a99]/20 dark:border-[#5C9DFF]/30 pl-3 py-1">
                  &ldquo;{justificacion.casoDetalle}&rdquo;
                </p>
              </div>

              <div>
                {justificacion.documento.tieneArchivo ? (
                  <span className="inline-flex items-center gap-2 text-[#004a99] dark:text-[#5C9DFF] font-medium text-sm bg-[#004a99]/10 dark:bg-[#5C9DFF]/20 px-3 py-2 rounded-lg">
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
                  className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Motivo de rechazo{" "}
                  <span className="font-bold text-red-600 dark:text-red-400">
                    *
                  </span>
                </Label>
                <textarea
                  id="motivoRechazo"
                  className="w-full mt-2 min-h-25 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none resize-none text-sm"
                  placeholder="Explique detalladamente la razón por la cual no se acepta esta justificación..."
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                />
              </div>
            </>
          )}
        </div>

        <DialogFooter className="p-6 pt-0 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3 rounded-b-2xl border-t border-slate-100 dark:border-slate-700 mt-4">
          <Button
            variant="ghost"
            className="h-11 rounded-xl px-5 font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button
            className="h-11 rounded-xl px-6 font-bold bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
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
