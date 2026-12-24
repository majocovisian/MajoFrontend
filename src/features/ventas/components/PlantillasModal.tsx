"use client";

import { useState } from "react";
import { LayoutTemplate, Plus, SquarePen, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { mensajeError } from "@/features/bases/services/basesService";
import { tablasService, type TablaVentas } from "../services/tablasService";
import { ConfirmarEliminar } from "./ConfirmarEliminar";
import { Boton, ModalVentas } from "./ModalVentas";
import { PlantillaForm } from "./PlantillaForm";

type PlantillasModalProps = {
  tablas: TablaVentas[];
  onClose: () => void;
  onCambio: () => void;
};

export function PlantillasModal({ tablas, onClose, onCambio }: PlantillasModalProps) {
  const [editando, setEditando] = useState<TablaVentas | "nueva" | null>(null);
  const [eliminando, setEliminando] = useState<TablaVentas | null>(null);

  if (editando) {
    return (
      <PlantillaForm
        tabla={editando === "nueva" ? null : editando}
        onVolver={() => setEditando(null)}
        onGuardada={() => {
          toast.success("Plantilla guardada");
          setEditando(null);
          onCambio();
        }}
      />
    );
  }

  if (eliminando) {
    return (
      <ConfirmarEliminar
        titulo={`¿Eliminar la tabla ${eliminando.nombre}?`}
        descripcion="Dejará de verse para todos, junto con sus registros. Los datos quedan guardados en la base de datos, pero desde el sistema no se puede volver a mostrar."
        onClose={() => setEliminando(null)}
        onConfirmar={async () => {
          try {
            await tablasService.eliminar(eliminando.id);
          } catch (e) {
            return mensajeError(e, "No se pudo eliminar la tabla.");
          }
          toast.success(`Tabla ${eliminando.nombre} eliminada`);
          setEliminando(null);
          onCambio();
          return null;
        }}
      />
    );
  }

  return (
    <ModalVentas
      icono={LayoutTemplate}
      titulo="Gestionar plantillas"
      descripcion="Crea tablas nuevas o cambia las que ya existen"
      onClose={onClose}
      acciones={
        <>
          <Boton onClick={onClose}>Cerrar</Boton>
          <Boton tono="primario" icono={Plus} onClick={() => setEditando("nueva")}>
            Nueva tabla
          </Boton>
        </>
      }
    >
      <ul className="space-y-2">
        {tablas.map((tabla) => (
          <li key={tabla.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-800/60">
            <span className="h-4 w-4 shrink-0 rounded-full ring-1 ring-black/10" style={{ backgroundColor: tabla.color }} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-black text-slate-900 dark:text-white">{tabla.nombre}</p>
              <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {tabla.tipo !== "personalizada" ? "Tabla del sistema · columnas fijas" : tabla.columnas.map((c) => c.nombre).join(" · ")}
              </p>
            </div>
            <Boton icono={SquarePen} onClick={() => setEditando(tabla)}>
              Editar
            </Boton>
            {tabla.tipo === "personalizada" && (
              <button
                type="button"
                onClick={() => setEliminando(tabla)}
                aria-label={`Eliminar ${tabla.nombre}`}
                title="Eliminar"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border accion-rojo transition-colors"
              >
                <Trash2 size={15} />
              </button>
            )}
          </li>
        ))}
      </ul>
    </ModalVentas>
  );
}
