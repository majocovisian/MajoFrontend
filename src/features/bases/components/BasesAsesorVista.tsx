"use client";

import { useState } from "react";
import { BaseDiariaAsesor } from "@/features/ventas/components/VentasAsesorDetalle";
import { BotonCompartidos } from "@/features/ventas/components/BotonCompartidos";
import { SelectorTablas } from "@/features/ventas/components/SelectorTablas";
import { agruparTablas, compartidasCon, puedeAbrirBase } from "@/features/ventas/lib/agruparTablas";
import type { TablaVentas } from "@/features/ventas/services/tablasService";
import { BasesEncabezado } from "./BasesEncabezado";

export function BasesAsesorVista({ idAsesor, tablas }: { idAsesor: number; tablas: TablaVentas[] }) {
  const [elegida, setElegida] = useState<number | null>(null);
  const propias = tablas.filter((t) => t.responsable?.id === idAsesor && puedeAbrirBase(t));
  const tabla = propias.find((t) => t.id === elegida) ?? propias[0];
  const compartidas = compartidasCon(tablas, idAsesor).filter((t) => t.responsable).length;

  return (
    <div className="w-full h-full space-y-6 bg-transparent p-6">
      <BasesEncabezado etiqueta="Mi cartera" titulo="Mi base Vodafone" descripcion="Clientes asignados según el día de asignación" />
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        {tabla && (propias.length > 1 || compartidas > 0) && (
          <SelectorTablas grupos={agruparTablas(propias, idAsesor)} activa={tabla.id} onElegir={setElegida} />
        )}
        <BotonCompartidos origen="base" total={compartidas} />
      </div>
      {tabla && (
        <BaseDiariaAsesor
          key={tabla.id}
          idAsesor={idAsesor}
          mensajeVacio="No hay clientes asignados este día."
          editable
          soloLectura={tabla.accesos.base !== "editar"}
        />
      )}
    </div>
  );
}
