"use client";

import { Check, X } from "lucide-react";
import type { ResultadoExito } from "../hooks/useCargaBase";

type BasesExitoAvisoProps = {
  resultado: ResultadoExito;
  onCerrar: () => void;
};

const formato = new Intl.NumberFormat("es-ES");

export function BasesExitoAviso({ resultado, onCerrar }: BasesExitoAvisoProps) {
  const { cantidad, asesores, pendientes } = resultado;

  return (
    <section
      role="status"
      className="flex items-center gap-4 rounded-md border border-emerald-200 bg-emerald-50 px-5 py-4 shadow-sm dark:border-emerald-500/30 dark:bg-emerald-500/10"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-white shadow-sm">
        <Check size={20} strokeWidth={3} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-black text-emerald-900 dark:text-emerald-100">¡Clientes enviados con éxito!</p>
        <p className="mt-0.5 text-xs font-medium text-emerald-800/80 dark:text-emerald-200/80">
          {cantidad === 1 ? "El registro ha sido asignado" : `Los ${formato.format(cantidad)} registros han sido distribuidos y asignados`}{" "}
          correctamente {asesores === 1 ? "al asesor seleccionado en su bandeja" : "a los asesores seleccionados en sus bandejas"} de gestión.
          {pendientes > 0 && (
            <>
              {" "}
              Quedan <b>{formato.format(pendientes)}</b> registros por asignar.
            </>
          )}
        </p>
      </div>
      <span className="hidden shrink-0 rounded-md border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-700 sm:inline-flex dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300">
        {pendientes > 0 ? "Parcial" : "Completado"}
      </span>
      <button
        type="button"
        onClick={onCerrar}
        aria-label="Cerrar mensaje"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-emerald-700 transition-colors hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
      >
        <X size={15} />
      </button>
    </section>
  );
}
