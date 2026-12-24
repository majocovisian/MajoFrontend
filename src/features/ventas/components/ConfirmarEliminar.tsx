"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Boton, ModalVentas } from "./ModalVentas";

type ConfirmarEliminarProps = {
  titulo: string;
  descripcion: string;
  onClose: () => void;
  /** Devuelve el mensaje de error, o null si se eliminó. */
  onConfirmar: () => Promise<string | null>;
};

export function ConfirmarEliminar({ titulo, descripcion, onClose, onConfirmar }: ConfirmarEliminarProps) {
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirmar = async () => {
    setEliminando(true);
    const problema = await onConfirmar();
    if (!problema) return;
    setError(problema);
    setEliminando(false);
  };

  return (
    <ModalVentas
      icono={Trash2}
      titulo={titulo}
      descripcion="Confirma antes de continuar"
      ancho="sm:max-w-lg"
      bloqueado={eliminando}
      error={error}
      onClose={onClose}
      acciones={
        <>
          <Boton onClick={onClose} disabled={eliminando}>
            Cancelar
          </Boton>
          <Boton tono="peligro" icono={Trash2} cargando={eliminando} onClick={() => void confirmar()}>
            Eliminar
          </Boton>
        </>
      }
    >
      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{descripcion}</p>
    </ModalVentas>
  );
}
