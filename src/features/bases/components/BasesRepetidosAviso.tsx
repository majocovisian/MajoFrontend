"use client";

import { useState } from "react";
import { ChevronDown, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RegistroRepetido } from "../lib/repetidos";

type BasesRepetidosAvisoProps = {
  archivo: string;
  repetidos: RegistroRepetido[];
  onCerrar: () => void;
};

const formato = new Intl.NumberFormat("es-ES");

function describirMotivo({ motivo, coincidencia }: RegistroRepetido) {
  if (motivo === "numero-invalido") return "Número no válido";
  if (motivo === "en-archivo") return "Repetido dentro del mismo archivo";
  if (motivo === "otro-dni") return `Mismo número con otro DNI (${coincidencia?.dni ?? "—"})`;
  if (motivo === "en-base") return coincidencia?.asesor ? `Ya está en la base (asesor: ${coincidencia.asesor})` : "Ya está en la base";
  return `Ya está cargado (#${coincidencia?.fila ?? "—"})`;
}

export function BasesRepetidosAviso({ archivo, repetidos, onCerrar }: BasesRepetidosAvisoProps) {
  const [abierto, setAbierto] = useState(false);
  const conOtroDni = repetidos.filter((r) => r.motivo === "otro-dni").length;

  return (
    <section
      role="status"
      className="overflow-hidden rounded-md border border-amber-200 bg-amber-50 shadow-sm dark:border-amber-500/30 dark:bg-amber-500/10"
    >
      <div className="flex items-start gap-3 px-4 py-3">
        <TriangleAlert size={18} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-300" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black text-amber-900 dark:text-amber-100">
            Se omitieron {formato.format(repetidos.length)} registro{repetidos.length === 1 ? "" : "s"}
          </p>
          <p className="mt-0.5 text-xs font-medium text-amber-800/80 dark:text-amber-200/80">
            De <b>{archivo}</b>. El número del cliente no puede repetirse ni estar ya guardado en la base.
            {conOtroDni > 0 && (
              <>
                {" "}
                <b>{formato.format(conOtroDni)}</b> tiene{conOtroDni === 1 ? "" : "n"} el mismo número con otro DNI, revísalo.
              </>
            )}
          </p>
          <button
            type="button"
            onClick={() => setAbierto((v) => !v)}
            aria-expanded={abierto}
            className="mt-2 flex items-center gap-1 text-xs font-bold text-amber-900 hover:underline dark:text-amber-100"
          >
            {abierto ? "Ocultar detalle" : "Ver registros omitidos"}
            <ChevronDown size={14} className={cn("transition-transform", abierto && "rotate-180")} />
          </button>
        </div>
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar aviso"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-amber-700 transition-colors hover:bg-amber-100 dark:text-amber-200 dark:hover:bg-amber-500/20"
        >
          <X size={15} />
        </button>
      </div>

      {abierto && (
        <div className="max-h-64 overflow-auto border-t border-amber-200 bg-white dark:border-amber-500/30 dark:bg-slate-900">
          <table className="w-full min-w-[560px] text-xs">
            <thead className="sticky top-0 bg-amber-100/80 text-left text-[10px] font-black uppercase tracking-wider text-amber-900 dark:bg-amber-500/20 dark:text-amber-100">
              <tr>
                <th className="px-4 py-2">Número</th>
                <th className="px-3 py-2">DNI</th>
                <th className="px-3 py-2">Nombre</th>
                <th className="px-3 py-2">Motivo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {repetidos.map((repetido, i) => (
                <tr key={i}>
                  <td className="px-4 py-2 font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-100">
                    {repetido.registro.numero}
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-600 dark:text-slate-300">{repetido.registro.dni || "—"}</td>
                  <td className="max-w-56 truncate px-3 py-2 font-semibold uppercase text-slate-700 dark:text-slate-200">
                    {repetido.registro.nombre || "—"}
                  </td>
                  <td
                    className={cn(
                      "px-3 py-2 font-semibold",
                      repetido.motivo === "otro-dni" ? "text-rose-600 dark:text-rose-300" : "text-slate-500 dark:text-slate-400",
                    )}
                  >
                    {describirMotivo(repetido)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
