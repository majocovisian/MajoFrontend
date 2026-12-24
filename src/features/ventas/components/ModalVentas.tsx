"use client";

import type { ReactNode } from "react";
import { AlertCircle, Loader2, type LucideIcon } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const CLASE_INPUT =
  "h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-900 shadow-sm placeholder:font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white";

export const CLASE_ETIQUETA = "mb-1.5 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400";

type ModalVentasProps = {
  icono: LucideIcon;
  titulo: string;
  descripcion: string;
  ancho?: string;
  bloqueado?: boolean;
  error?: string | null;
  acciones: ReactNode;
  onClose: () => void;
  children: ReactNode;
};

export function ModalVentas({
  icono: Icono,
  titulo,
  descripcion,
  ancho = "sm:max-w-2xl",
  bloqueado = false,
  error,
  acciones,
  onClose,
  children,
}: ModalVentasProps) {
  return (
    <Dialog open onOpenChange={(abierto) => !abierto && !bloqueado && onClose()}>
      <DialogContent className={cn("flex max-h-[90vh] flex-col gap-0 overflow-hidden rounded-3xl p-0 dark:bg-slate-900", ancho)}>
        <header className="flex items-center gap-4 border-b border-slate-200 px-6 py-5 pr-12 dark:border-slate-800">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm">
            <Icono size={20} />
          </div>
          <div className="min-w-0">
            <DialogTitle className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">{titulo}</DialogTitle>
            <DialogDescription className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">{descripcion}</DialogDescription>
          </div>
        </header>
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">{children}</div>
        {error && (
          <p role="alert" className="flex items-start gap-2 border-t border-rose-200 bg-rose-50 px-6 py-3 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            {error}
          </p>
        )}
        <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 px-6 py-4 dark:border-slate-800">{acciones}</footer>
      </DialogContent>
    </Dialog>
  );
}

const TONOS = {
  primario: "bg-[#004a99] text-white hover:bg-[#0061bd]",
  peligro: "bg-rose-600 text-white hover:bg-rose-700",
  secundario:
    "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800",
};

type BotonProps = {
  tono?: keyof typeof TONOS;
  icono?: LucideIcon;
  cargando?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
};

export function Boton({ tono = "secundario", icono: Icono, cargando = false, disabled = false, onClick, children }: BotonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || cargando}
      className={cn(
        "flex h-10 items-center gap-2 rounded-full px-4 text-[11px] font-black uppercase shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        TONOS[tono],
      )}
    >
      {cargando ? <Loader2 size={14} className="animate-spin" /> : Icono && <Icono size={14} />}
      {children}
    </button>
  );
}
