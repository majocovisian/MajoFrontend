"use client";

import Link from "next/link";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export const CLASE_BOTON_FILA =
  "flex h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-[11px] font-black uppercase text-slate-600 shadow-sm transition-colors hover:border-[#004a99]/40 hover:text-[#004a99] disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white";

export const CLASE_BOTON_PRINCIPAL =
  "flex h-9 items-center gap-1.5 rounded-full bg-[#004a99] px-3.5 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd]";

export function BotonSoloIcono({ etiqueta, icono: Icono, peligro, onClick }: { etiqueta: string; icono: LucideIcon; peligro?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={etiqueta}
      title={etiqueta}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800",
        peligro ? "hover:text-rose-600" : "hover:text-[#004a99] dark:hover:text-white",
      )}
    >
      <Icono size={15} />
    </button>
  );
}

export function Volver({ href, texto }: { href: string; texto: string }) {
  return (
    <Link href={href} className={cn(CLASE_BOTON_FILA, "w-fit")}>
      <ArrowLeft size={14} />
      {texto}
    </Link>
  );
}

export function Aviso({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-md border border-slate-200 bg-white px-6 py-14 text-center text-sm font-semibold text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      {children}
    </p>
  );
}
