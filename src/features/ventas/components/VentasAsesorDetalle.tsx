"use client";

import { useState } from "react";
import { ArrowLeft, Database, LayoutGrid } from "lucide-react";
import { CargoAsesor } from "@/features/bases/components/AsesorSelect";
import { getInitials } from "@/lib/media";
import { cn } from "@/lib/utils";
import type { VentaAsesor } from "@/types/venta.types";
import { VENTAS_REGISTROS_POR_PAGINA } from "../constants/ventas.constants";
import { useVentas } from "../hooks/useVentas";
import { FechaReporte, hoyLima } from "./FechaReporte";
import { VentasBaseTable } from "./VentasBaseTable";
import { VentasTable } from "./VentasTable";

export type VistaAsesor = "tabla" | "base";

type VentasAsesorDetalleProps = {
  asesor: VentaAsesor;
  vista: VistaAsesor;
  onCambiarVista: (vista: VistaAsesor) => void;
  onVolver: () => void;
  puedeEliminar?: boolean;
};

function propsDeTabla(datos: ReturnType<typeof useVentas>) {
  return {
    ventas: datos.ventas,
    total: datos.total,
    pagina: datos.pagina,
    porPagina: datos.porPagina,
    busqueda: datos.busqueda,
    cargando: datos.cargando,
    error: datos.error,
    onPagina: datos.setPagina,
    onPorPagina: datos.cambiarPorPagina,
    onBusqueda: datos.setBusqueda,
    onVentaActualizada: datos.actualizarVenta,
  };
}

function TablaDelAsesor({ idAsesor, puedeEliminar }: { idAsesor: number; puedeEliminar: boolean }) {
  const datos = useVentas(VENTAS_REGISTROS_POR_PAGINA[0], idAsesor);
  return (
    <VentasTable {...propsDeTabla(datos)} onRecargar={datos.recargar} puedeEliminar={puedeEliminar} ocultarColumnaAsesor />
  );
}

export function BaseDiariaAsesor({
  idAsesor,
  mensajeVacio = "No se le asignaron clientes este día.",
  editable = false,
}: {
  idAsesor: number;
  mensajeVacio?: string;
  editable?: boolean;
}) {
  const [fecha, setFecha] = useState(hoyLima);
  const datos = useVentas(VENTAS_REGISTROS_POR_PAGINA[0], idAsesor, fecha);

  const cambiarFecha = (nueva: string) => {
    setFecha(nueva);
    datos.aplicarFiltros({ ...datos.filtros, fechaInicio: nueva, fechaFin: nueva });
  };

  return (
    <div className="space-y-4">
      <section className="flex flex-wrap items-end justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <FechaReporte value={fecha} onChange={cambiarFecha} />
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          <b className="text-slate-900 tabular-nums dark:text-white">{datos.total}</b> cliente{datos.total === 1 ? "" : "s"} asignado
          {datos.total === 1 ? "" : "s"} este día
        </p>
      </section>
      <VentasBaseTable {...propsDeTabla(datos)} mensajeVacio={mensajeVacio} onRecargar={datos.recargar} editable={editable} />
    </div>
  );
}

export function VentasAsesorDetalle({ asesor, vista, onCambiarVista, onVolver, puedeEliminar = true }: VentasAsesorDetalleProps) {
  return (
    <div className="space-y-4">
      <section className="flex flex-col gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onVolver}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-[11px] font-black uppercase text-slate-600 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <ArrowLeft size={14} />
            Volver
          </button>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#004a99] text-[11px] font-bold text-white">
            {getInitials(asesor.nombre)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-black uppercase text-slate-900 dark:text-white">{asesor.nombre}</p>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
              {asesor.cargo && <CargoAsesor cargo={asesor.cargo} />}
              {!asesor.activo && (
                <span className="rounded bg-rose-50 px-1.5 py-px text-[9px] font-black uppercase text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                  Inactivo
                </span>
              )}
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {asesor.totalClientes} cliente{asesor.totalClientes === 1 ? "" : "s"} en total
              </span>
            </div>
          </div>
        </div>

        <div role="tablist" aria-label="Vista" className="flex shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
          {(
            [
              { id: "tabla", label: "Tabla", icono: <LayoutGrid size={13} /> },
              { id: "base", label: "Base", icono: <Database size={13} /> },
            ] as const
          ).map((opcion) => (
            <button
              key={opcion.id}
              type="button"
              role="tab"
              aria-selected={vista === opcion.id}
              onClick={() => onCambiarVista(opcion.id)}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-lg px-3 text-[11px] font-black uppercase transition-colors",
                vista === opcion.id ? "bg-[#004a99] text-white shadow-sm" : "text-slate-500 hover:text-[#004a99] dark:text-slate-400 dark:hover:text-white",
              )}
            >
              {opcion.icono}
              {opcion.label}
            </button>
          ))}
        </div>
      </section>

      {vista === "tabla" ? <TablaDelAsesor idAsesor={asesor.id} puedeEliminar={puedeEliminar} /> : <BaseDiariaAsesor idAsesor={asesor.id} />}
    </div>
  );
}
