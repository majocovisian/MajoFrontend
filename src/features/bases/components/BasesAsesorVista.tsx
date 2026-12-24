"use client";

import { BaseDiariaAsesor } from "@/features/ventas/components/VentasAsesorDetalle";
import { BasesEncabezado } from "./BasesEncabezado";

export function BasesAsesorVista({ idAsesor }: { idAsesor: number }) {
  return (
    <div className="w-full h-full space-y-6 bg-transparent p-6">
      <BasesEncabezado
        etiqueta="Mi cartera"
        titulo="Mi base Vodafone"
        descripcion="Clientes que se te asignaron según el día de asignación"
      />
      <BaseDiariaAsesor idAsesor={idAsesor} mensajeVacio="No se te asignaron clientes este día." editable />
    </div>
  );
}
