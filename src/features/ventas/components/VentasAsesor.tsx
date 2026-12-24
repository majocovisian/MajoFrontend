"use client";

import { useState } from "react";
import { VENTAS_REGISTROS_POR_PAGINA } from "../constants/ventas.constants";
import { useVentas } from "../hooks/useVentas";
import { diasDeLaSemana, hoyLima } from "./FechaReporte";
import { HojasDiarias } from "./HojasDiarias";
import { VentasFiltros } from "./VentasFiltros";
import { VentasHeader } from "./VentasHeader";
import { VentasTable } from "./VentasTable";

type VentasAsesorProps = {
  titulo: string;
  soloLectura: boolean;
};

export function VentasAsesor({ titulo, soloLectura }: VentasAsesorProps) {
  const [hojaActual] = useState(() => diasDeLaSemana(hoyLima()).at(-1));
  const datos = useVentas(VENTAS_REGISTROS_POR_PAGINA[0], undefined, undefined, hojaActual);

  return (
    <>
      <VentasHeader
        title={titulo}
        badge={`${datos.total} ${datos.canceladas ? "cancelada" : "venta"}${datos.total === 1 ? "" : "s"}`}
        description="Ventas y seguimientos de tus clientes asignados"
      />
      <VentasFiltros key={String(datos.canceladas)} canceladas={datos.canceladas} aplicados={datos.filtros} onAplicar={datos.aplicarFiltros} vistaAsesor />
      <VentasTable
        ventas={datos.ventas}
        total={datos.total}
        pagina={datos.pagina}
        porPagina={datos.porPagina}
        busqueda={datos.busqueda}
        cargando={datos.cargando}
        error={datos.error}
        onPagina={datos.setPagina}
        onPorPagina={datos.cambiarPorPagina}
        onBusqueda={datos.setBusqueda}
        onVentaActualizada={datos.actualizarVenta}
        onRecargar={datos.recargar}
        canceladas={{ activo: datos.canceladas, onCambiar: datos.cambiarCanceladas }}
        soloLectura={soloLectura}
        vistaAsesor
      />
      <HojasDiarias conTodas={datos.canceladas} activa={datos.hoja} onCambiar={datos.cambiarHoja} />
    </>
  );
}
