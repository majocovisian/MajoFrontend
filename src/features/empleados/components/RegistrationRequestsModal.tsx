"use client";

import { ClipboardCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type {
  CodigoRegistroDiario,
  SolicitudRegistroEmpleado,
} from "@/types/empleado.types";
import { RegistrationCodePanel } from "./RegistrationCodePanel";
import { RegistrationRequestsPanel } from "./RegistrationRequestsPanel";

interface Props {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  code: CodigoRegistroDiario;
  requests: SolicitudRegistroEmpleado[];
  onGenerate: () => void;
  onApprove: (id: number) => void;
  onReject: (id: number) => void;
  onRemove: (id: number) => void;
}

export function RegistrationRequestsModal({
  isOpen,
  onClose,
  code,
  requests,
  onGenerate,
  onApprove,
  onReject,
  onRemove,
}: Props) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="!w-[min(1180px,calc(100vw-2rem))] !max-w-[min(1180px,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 p-0 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 sm:!max-w-[min(1180px,calc(100vw-2rem))]">
        <DialogHeader className="border-b border-slate-200 bg-white px-6 py-5 text-left dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#004a99] text-white">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-black uppercase leading-none text-[#004a99] dark:text-blue-300">
                Solicitudes de registro
              </DialogTitle>
              <DialogDescription className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                Administra el código diario y aprueba o rechaza las cuentas
                creadas por los usuarios.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="grid max-h-[76vh] gap-5 overflow-y-auto p-5 xl:grid-cols-[420px_1fr]">
          <RegistrationCodePanel code={code} onGenerate={onGenerate} />
          <RegistrationRequestsPanel
            requests={requests}
            onApprove={onApprove}
            onReject={onReject}
            onRemove={onRemove}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
