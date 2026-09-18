"use client";

import React from "react";
import { Clock, XCircle } from "lucide-react";
import type { Chiste } from "@/types/noticia.types";
import { Button } from "@/components/ui/button";

interface Props {
  chiste: Chiste;
  onCancel: (id: number | string) => void;
  isCancelling?: boolean;
}

export function ChistePendienteBanner({ chiste, onCancel, isCancelling }: Props) {
  return (
    <div className="w-full bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-4 transition-all shadow-sm">
      {/* Etiqueta Pendiente de aprobación */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
          <Clock className="w-4 h-4 animate-spin text-amber-600 dark:text-amber-400" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Pendiente de aprobación
          </span>
        </div>
        <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/50 px-2.5 py-0.5 rounded-full border border-amber-200 dark:border-amber-700/50">
          Solo visible para ti (expira en 48h)
        </span>
      </div>

      {/* Contenedor con el chiste y botón Cancelar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-2">
        <div className="flex-1 bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/50 rounded-xl p-3 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-medium">
          "{chiste.text}"
        </div>

        <Button
          onClick={() => onCancel(chiste.id)}
          disabled={isCancelling}
          variant="outline"
          className="border border-rose-200 dark:border-rose-900/50 bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 font-semibold text-xs h-10 px-4 rounded-xl shrink-0 flex items-center gap-1.5 transition-colors"
        >
          <XCircle className="w-4 h-4" />
          <span>{isCancelling ? "Cancelando..." : "Cancelar"}</span>
        </Button>
      </div>
    </div>
  );
}
