"use client";

import { VENTAS_MOCK } from "../constants/ventas.mock";
import { VentasFiltros } from "./VentasFiltros";
import { VentasHeader } from "./VentasHeader";
import { VentasTable } from "./VentasTable";

type VentasAsesorProps = {
  nombre: string;
};

export function VentasAsesor({ nombre }: VentasAsesorProps) {
  return (
    <>
      <VentasHeader
        title={`Tabla del asesor: ${nombre}`}
        badge={`${VENTAS_MOCK.length} asignados`}
        description="Ventas y seguimientos de tus clientes asignados"
      />
      <VentasFiltros mostrarAgentes={false} />
      <VentasTable ventas={VENTAS_MOCK} vistaAsesor />
    </>
  );
}
