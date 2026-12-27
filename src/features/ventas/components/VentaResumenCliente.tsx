import type { ReactNode } from "react";
import { textoSobre } from "@/features/bases/lib/coloresEstado";
import type { Venta } from "@/types/venta.types";
import { seguimientoDe } from "../constants/ventas.constants";

function Dato({ etiqueta, valor }: { etiqueta: string; valor: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-black uppercase tracking-wider text-slate-400">{etiqueta}</dt>
      <dd className="mt-0.5 truncate text-xs font-bold text-slate-800 dark:text-slate-100">{valor}</dd>
    </div>
  );
}

export function VentaResumenCliente({ venta }: { venta: Venta }) {
  const estado = seguimientoDe(venta.seguimiento);

  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 sm:grid-cols-3 dark:border-slate-700 dark:bg-slate-800/60">
      <Dato etiqueta="Registro" valor={`#${venta.id}`} />
      <Dato etiqueta="DNI" valor={<span className="font-mono">{venta.dni || "—"}</span>} />
      <Dato etiqueta="Número" valor={<span className="font-mono tabular-nums">{venta.numero}</span>} />
      <div className="col-span-2 min-w-0">
        <Dato etiqueta="Cliente" valor={<span className="uppercase">{venta.cliente || "—"}</span>} />
      </div>
      <Dato
        etiqueta="Estado"
        valor={
          estado ? (
            <span
              className="inline-flex rounded-full px-2 py-0.5 text-[10px] font-black uppercase"
              style={{ backgroundColor: estado.color, color: textoSobre(estado.color) }}
            >
              {estado.nombre}
            </span>
          ) : (
            <span className="inline-flex rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-black uppercase text-slate-600 dark:bg-slate-700 dark:text-slate-300">
              Sin estado
            </span>
          )
        }
      />
    </dl>
  );
}
