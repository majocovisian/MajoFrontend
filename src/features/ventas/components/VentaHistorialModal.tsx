"use client";

import { useCallback } from "react";
import type { Venta } from "@/types/venta.types";
import { ventasService } from "../services/ventasService";
import { HistorialModal } from "./HistorialModal";

export type CampoHistorial = { campo: string; nombre: string };

type VentaHistorialModalProps = {
  venta: Venta;
  celda?: CampoHistorial;
  onClose: () => void;
};

export function VentaHistorialModal({ venta, celda, onClose }: VentaHistorialModalProps) {
  const listar = useCallback(() => ventasService.historial(venta.id, celda?.campo), [venta.id, celda?.campo]);

  return (
    <HistorialModal
      titulo={celda ? `Historial de ${celda.nombre}` : "Historial de cambios"}
      descripcion={`Registro #${venta.id} — ${(venta.cliente || venta.numero).toUpperCase()}`}
      listar={listar}
      onClose={onClose}
    />
  );
}
