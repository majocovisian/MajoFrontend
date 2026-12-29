"use client";

import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, CalendarPlus, Database, LayoutGrid } from "lucide-react";
import { CargoAsesor } from "@/features/bases/components/AsesorSelect";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { getInitials } from "@/lib/media";
import { cn } from "@/lib/utils";
import type { VentaAsesor } from "@/types/venta.types";
import { VENTAS_REGISTROS_POR_PAGINA } from "../constants/ventas.constants";
import { useCambiosVentas } from "../hooks/useCambiosVentas";
import { useVentas } from "../hooks/useVentas";
import { ventasService } from "../services/ventasService";
import { DiasPermitidosModal } from "./DiasPermitidosModal";
import { VentasDesdeModal } from "./VentasDesdeModal";
import { diasDeLaSemana, FechaReporte, hoyLima } from "./FechaReporte";
import { HojasDiarias } from "./HojasDiarias";
import { VentasBaseTable } from "./VentasBaseTable";
import { VentasFiltros } from "./VentasFiltros";
import { VentasTable } from "./VentasTable";

export type VistaAsesor = "tabla" | "base";

type VentasAsesorDetalleProps = {
  asesor: VentaAsesor;
  vista: VistaAsesor;
  onCambiarVista: (vista: VistaAsesor) => void;
  onVolver: () => void;
  accion?: ReactNode;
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

function TablaDelAsesor({ idAsesor }: { idAsesor: number }) {
  const datos = useVentas(VENTAS_REGISTROS_POR_PAGINA[0], idAsesor);
  const { role } = useLayoutSession();
  const [habilitando, setHabilitando] = useState(false);

  return (
    <>
      <VentasFiltros aplicados={datos.filtros} onAplicar={datos.aplicarFiltros} asesorFijo />
      <VentasTable
        {...propsDeTabla(datos)}
        onRecargar={datos.recargar}
        ocultarColumnaAsesor
        accion={
          role === "admin" ? (
            <button
              type="button"
              onClick={() => setHabilitando(true)}
              className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#004a99] px-3 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd]"
            >
              <CalendarPlus size={14} />
              Habilitar fechas
            </button>
          ) : undefined
        }
      />
      {habilitando && <VentasDesdeModal idAsesor={idAsesor} onClose={() => setHabilitando(false)} />}
    </>
  );
}

export function BaseDiariaAsesor({
  idAsesor,
  mensajeVacio = "No se le asignaron clientes este día.",
  editable = false,
  soloLectura = false,
}: {
  idAsesor: number;
  mensajeVacio?: string;
  editable?: boolean;
  soloLectura?: boolean;
}) {
  const [fecha, setFecha] = useState(() => (editable ? (diasDeLaSemana(hoyLima()).at(-1) ?? hoyLima()) : hoyLima()));
  const datos = useVentas(VENTAS_REGISTROS_POR_PAGINA[0], idAsesor, fecha);

  const { role } = useLayoutSession();
  const [dias, setDias] = useState<string[]>([]);
  const [asignandoDias, setAsignandoDias] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vigente = true;
    ventasService
      .diasPermitidos(idAsesor)
      .then((lista) => vigente && setDias(lista))
      .catch(() => undefined);
    return () => {
      vigente = false;
    };
  }, [idAsesor, version]);

  useCambiosVentas(useCallback(() => setVersion((v) => v + 1), []));

  const cambiarFecha = (nueva: string) => {
    setFecha(nueva);
    datos.aplicarFiltros({ ...datos.filtros, fechaInicio: nueva, fechaFin: nueva });
  };

  return (
    <div className="space-y-4">
      {!editable && (
        <section className="flex flex-wrap items-end justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <FechaReporte value={fecha} onChange={cambiarFecha} />
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            <b className="text-slate-900 tabular-nums dark:text-white">{datos.total}</b> cliente{datos.total === 1 ? "" : "s"} asignado
            {datos.total === 1 ? "" : "s"} este día
          </p>
        </section>
      )}
      <VentasBaseTable
        {...propsDeTabla(datos)}
        mensajeVacio={mensajeVacio}
        onRecargar={datos.recargar}
        editable={editable && !soloLectura}
        soloLectura={soloLectura}
        accion={
          !editable && role === "admin" ? (
            <button
              type="button"
              onClick={() => setAsignandoDias(true)}
              className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#004a99] px-3 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd]"
            >
              <CalendarPlus size={14} />
              Habilitar días
            </button>
          ) : undefined
        }
      />
      <HojasDiarias
        activa={editable || diasDeLaSemana(hoyLima()).includes(fecha) || dias.includes(fecha) ? fecha : ""}
        onCambiar={cambiarFecha}
        extras={dias}
      />
      {asignandoDias && (
        <DiasPermitidosModal idAsesor={idAsesor} dias={dias} onClose={() => setAsignandoDias(false)} onGuardado={setDias} />
      )}
    </div>
  );
}

export function VentasAsesorDetalle({ asesor, vista, onCambiarVista, onVolver, accion }: VentasAsesorDetalleProps) {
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
              <EtiquetaVendedorVodafone id={asesor.id} />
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

        <div className="flex flex-wrap items-center gap-2">
        {accion}
        <div role="tablist" aria-label="Vista" className="flex shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
          {(
            [
              { id: "tabla", label: "Canceladas", icono: <LayoutGrid size={13} /> },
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
        </div>
      </section>

      {vista === "tabla" ? <TablaDelAsesor idAsesor={asesor.id} /> : <BaseDiariaAsesor idAsesor={asesor.id} />}
    </div>
  );
}
