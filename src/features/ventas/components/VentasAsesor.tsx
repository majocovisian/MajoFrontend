"use client";

import { VENTAS_REGISTROS_POR_PAGINA } from "../constants/ventas.constants";
import { useVentas } from "../hooks/useVentas";
import { VentasFiltros } from "./VentasFiltros";
import { VentasHeader } from "./VentasHeader";
import { VentasTable } from "./VentasTable";

type VentasAsesorProps = {
  nombre: string;
};

export function VentasAsesor({ nombre }: VentasAsesorProps) {
  const datos = useVentas(VENTAS_REGISTROS_POR_PAGINA[0]);

  return (
    <>
      <VentasHeader
        title={`Tabla del asesor: ${nombre}`}
        badge={`${datos.total} venta${datos.total === 1 ? "" : "s"}`}
        description="Ventas y seguimientos de tus clientes asignados"
      />
      <VentasFiltros aplicados={datos.filtros} onAplicar={datos.aplicarFiltros} vistaAsesor />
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
        vistaAsesor
      />
    </>
  );
}
