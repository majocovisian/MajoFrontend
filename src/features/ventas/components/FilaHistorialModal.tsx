"use client";

import { useCallback } from "react";
import { tablasService, type ColumnaTabla, type FilaTabla, type TablaVentas } from "../services/tablasService";
import { HistorialModal } from "./HistorialModal";

type FilaHistorialModalProps = {
  tabla: TablaVentas;
  fila: FilaTabla;
  columna: ColumnaTabla;
  onClose: () => void;
  onComentado: () => void;
};

export function FilaHistorialModal({ tabla, fila, columna, onClose, onComentado }: FilaHistorialModalProps) {
  const listar = useCallback(() => tablasService.historial(tabla.id, fila.id, columna.id), [tabla.id, fila.id, columna.id]);

  return (
    <HistorialModal
      descripcion={[tabla.nombre, columna.etapa ?? columna.nombre, fila.datos[tabla.columnas[0].id]].filter(Boolean).join(" · ")}
      listar={listar}
      comentar={async (texto) => {
        await tablasService.guardarFila(tabla.id, fila.id, { datos: { [columna.id]: texto } });
        onComentado();
      }}
      onClose={onClose}
      soloLectura={tabla.accesos.general !== "editar"}
    />
  );
}
