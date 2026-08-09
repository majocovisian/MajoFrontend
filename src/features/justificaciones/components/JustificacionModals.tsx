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

  // Reiniciar comentario al abrir/cerrar con otra justificacion
  React.useEffect(() => {
    if (isOpen) setComentario("");
  }, [isOpen, justificacion?.id]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-150 p-0 overflow-hidden bg-white rounded-2xl">
        <DialogHeader className="p-6 pb-0 text-left">
          <DialogTitle className="text-xl font-bold text-gray-800 text-left">
            Aprobar Justificación
          </DialogTitle>
          <DialogDescription className="sr-only">
            Formulario para aprobar justificación.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-6 text-left">
          {justificacion && (
            <>
              <div className="bg-slate-50 p-4 rounded-xl flex items-center gap-4">
                <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
                  <AvatarImage
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${justificacion.empleado}`}
                  />
                  <AvatarFallback>JP</AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-bold text-gray-900 text-lg leading-tight">
                    {justificacion.empleado}
                  </h4>
                  <p className="text-sm text-gray-500">
                    ID: {justificacion.codigo} • {justificacion.tipo}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase mb-1">
                    TIPO DE JUSTIFICACIÓN
                  </p>
                  <div className="flex items-center gap-2 text-blue-600 font-medium text-sm">
                    <Briefcase size={16} />
                    <span>{justificacion.tipo}</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase mb-1">
                    PERIODO SOLICITADO
                  </p>
                  <div className="flex items-center gap-2 text-blue-600 font-medium text-sm">
                    <Calendar size={16} />
                    <span>{justificacion.fechas}</span>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase mb-2">
                  MOTIVO / DESCRIPCIÓN
                </p>
                <p className="text-sm text-gray-600 italic border-l-4 border-blue-200 pl-3 py-1">
                  &ldquo;{justificacion.casoDetalle}&rdquo;
                </p>
              </div>

              <div>
                {justificacion.documento.tieneArchivo ? (
                  <span className="inline-flex items-center gap-2 text-blue-600 font-medium text-sm bg-blue-50 px-3 py-2 rounded-lg">
                    <Paperclip size={16} />
                    {justificacion.documento.originalName}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-slate-400 font-medium text-sm bg-slate-50 px-3 py-2 rounded-lg">
                    <Paperclip size={16} />
                    Sin documento adjunto
                  </span>
                )}
              </div>

              <div>
                <Label
                  htmlFor="comentario"
                  className="text-sm font-semibold text-gray-700"
                >
                  Comentario del administrador{" "}
                  <span className="text-gray-400 font-normal">(Opcional)</span>
                </Label>
                <textarea
                  id="comentario"
                  className="w-full mt-2 min-h-25 p-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none text-sm"
                  placeholder="Escribe un comentario o nota adicional..."
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                />
              </div>
            </>
          )}
        </div>

        <DialogFooter className="p-6 pt-0 bg-gray-50 flex justify-end gap-3 rounded-b-2xl border-t border-gray-100 mt-4">
          <Button
            variant="ghost"
            className="rounded-lg font-semibold text-gray-600"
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

  // Reiniciar motivo al abrir/cerrar con otra justificacion
  React.useEffect(() => {
    if (isOpen) setMotivo("");
  }, [isOpen, justificacion?.id]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-150 p-0 overflow-hidden bg-white rounded-2xl border-red-100 shadow-xl shadow-red-900/5">
        <DialogHeader className="p-6 pb-0 text-left">
          <DialogTitle className="text-xl font-bold text-red-600 flex items-center gap-2 text-left">
            <div className="bg-red-100 p-1.5 rounded-full">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="15" y1="9" x2="9" y2="15"></line>
                <line x1="9" y1="9" x2="15" y2="15"></line>
              </svg>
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
              <div className="bg-red-50/50 p-5 rounded-xl grid grid-cols-2 gap-4 border border-red-50 text-left">
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                    EMPLEADO
                  </p>
                  <p className="font-bold text-gray-900 text-sm">
                    {justificacion.empleado}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                    TIPO
                  </p>
                  <p className="font-semibold text-gray-800 text-sm">
                    {justificacion.tipo}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                    FECHAS
                  </p>
                  <p className="font-semibold text-gray-800 text-sm">
                    {justificacion.fechas}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                    DOCUMENTO
                  </p>
                  {justificacion.documento.tieneArchivo ? (
                    <span className="inline-flex items-center gap-1 text-blue-600 font-semibold text-sm">
                      <Paperclip size={14} />
                      {justificacion.documento.originalName}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-slate-400 font-semibold text-sm">
                      <Paperclip size={14} />
                      Sin documento
                    </span>
                  )}
                </div>
              </div>

              <div>
                <Label
                  htmlFor="motivoRechazo"
                  className="text-sm font-bold text-red-700"
                >
                  Motivo de rechazo *
                </Label>
                <textarea
                  id="motivoRechazo"
                  className="w-full mt-2 min-h-30 p-4 rounded-xl border border-red-200 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 outline-none resize-none text-sm placeholder:text-gray-400"
                  placeholder="Explique detalladamente la razón por la cual no se acepta esta justificación..."
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-2 font-medium">
                  Este comentario quedará registrado en la justificación.
                </p>
              </div>
            </>
          )}
        </div>

        <DialogFooter className="p-6 pt-0 bg-gray-50 flex justify-end gap-3 rounded-b-2xl border-t border-gray-100 mt-4">
          <Button
            variant="ghost"
            className="rounded-lg font-semibold text-gray-600 hover:bg-gray-200"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button
            className="rounded-lg font-bold bg-[#dd4b39] hover:bg-[#c9302c] text-white px-6 shadow-sm shadow-red-500/20 disabled:opacity-50"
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
