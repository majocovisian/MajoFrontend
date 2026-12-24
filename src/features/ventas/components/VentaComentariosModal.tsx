"use client";

import { useCallback } from "react";
import type { Venta } from "@/types/venta.types";
import { ventasService } from "../services/ventasService";
import { HistorialModal } from "./HistorialModal";

type VentaComentariosModalProps = {
  venta: Venta;
  onClose: () => void;
  onComentarioAgregado: (texto: string) => void;
  soloLectura?: boolean;
};

export function VentaComentariosModal({ venta, onClose, onComentarioAgregado, soloLectura }: VentaComentariosModalProps) {
  const listar = useCallback(() => ventasService.comentarios(venta.id), [venta.id]);

  return (
    <HistorialModal
      descripcion={`Registro #${venta.id} — ${(venta.cliente || venta.numero).toUpperCase()}`}
      listar={listar}
      comentar={async (texto) => {
        const nuevo = await ventasService.comentar(venta.id, texto);
        onComentarioAgregado(nuevo.texto);
      }}
      onClose={onClose}
      soloLectura={soloLectura}
    />
  );
}
