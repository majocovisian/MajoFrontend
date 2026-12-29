"use client";

import { useState } from "react";
import Link from "next/link";
import { Copy, FolderOpen, LayoutTemplate, Plus, SquarePen, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { mensajeError } from "@/features/bases/services/basesService";
import { ConfirmarEliminar } from "@/features/ventas/components/ConfirmarEliminar";
import { useConsultaVentas } from "../hooks/useConsultaVentas";
import { plantillasService, type Plantilla } from "../services/plantillasService";
import { AsignarTablaModal } from "./AsignarTablaModal";
import { Aviso, BotonSoloIcono, CLASE_BOTON_FILA, CLASE_BOTON_PRINCIPAL } from "./comunes";
import { PlantillaForm } from "./PlantillaForm";

type Modal = { tipo: "editar"; plantilla: Plantilla | null } | { tipo: "asignar" | "eliminar"; plantilla: Plantilla };

export function PlantillasContainer() {
  const { datos: plantillas, error, recargar } = useConsultaVentas(plantillasService.listar);
  const [modal, setModal] = useState<Modal | null>(null);
  const cerrar = () => setModal(null);
  const terminar = () => {
    cerrar();
    void recargar();
  };

  const duplicar = async (plantilla: Plantilla) => {
    try {
      await plantillasService.duplicar(plantilla.id);
      toast.success(`Plantilla ${plantilla.nombre} duplicada`);
      await recargar();
    } catch (e) {
      toast.error(mensajeError(e, "No se pudo duplicar la plantilla."));
    }
  };

  return (
    <div className="h-full w-full space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">Plantillas</h1>
        <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-300">
          Una plantilla define las columnas. Desde ella creas tablas y las asignas a cada persona.
        </p>
      </header>

      <button
        type="button"
        onClick={() => setModal({ tipo: "editar", plantilla: null })}
        className="flex h-28 w-full max-w-xs flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-white text-slate-500 transition-colors hover:border-[#004a99] hover:text-[#004a99] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-white"
      >
        <Plus size={28} />
        <span className="text-xs font-black uppercase">Nueva plantilla</span>
      </button>

      {!plantillas ? (
        <Aviso>{error ?? "Cargando plantillas…"}</Aviso>
      ) : (
        <ul className="space-y-3">
          {plantillas.map((plantilla) => (
            <li
              key={plantilla.id}
              className="flex flex-wrap items-center gap-4 rounded-md border border-l-4 border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              style={{ borderLeftColor: plantilla.color }}
            >
              <LayoutTemplate size={20} style={{ color: plantilla.color }} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-black uppercase text-slate-900 dark:text-white">{plantilla.nombre}</p>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {plantilla.tablas} tabla{plantilla.tablas === 1 ? "" : "s"}
                </p>
              </div>
              <div className="flex">
                <BotonSoloIcono etiqueta={`Editar ${plantilla.nombre}`} icono={SquarePen} onClick={() => setModal({ tipo: "editar", plantilla })} />
                {!plantilla.protegida && (
                  <BotonSoloIcono etiqueta={`Eliminar ${plantilla.nombre}`} icono={Trash2} peligro onClick={() => setModal({ tipo: "eliminar", plantilla })} />
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void duplicar(plantilla)}
                  disabled={plantilla.tipo === "vodafone"}
                  title={plantilla.tipo === "vodafone" ? "Vodafone usa la Base de clientes y no se puede duplicar" : undefined}
                  className={CLASE_BOTON_FILA}
                >
                  <Copy size={14} />
                  Duplicar
                </button>
                <Link href={`/plantillas/${plantilla.id}`} className={CLASE_BOTON_FILA}>
                  <FolderOpen size={14} />
                  Abrir panel
                </Link>
                <button type="button" onClick={() => setModal({ tipo: "asignar", plantilla })} className={CLASE_BOTON_PRINCIPAL}>
                  <UserPlus size={14} />
                  Asignar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {modal?.tipo === "editar" && (
        <PlantillaForm
          tabla={modal.plantilla}
          onVolver={cerrar}
          onGuardada={() => {
            toast.success("Plantilla guardada");
            terminar();
          }}
        />
      )}
      {modal?.tipo === "asignar" && <AsignarTablaModal plantilla={modal.plantilla} onClose={cerrar} onCreada={terminar} />}
      {modal?.tipo === "eliminar" && (
        <ConfirmarEliminar
          titulo={`¿Eliminar la plantilla ${modal.plantilla.nombre}?`}
          descripcion={`Dejarán de verse sus ${modal.plantilla.tablas} tablas y registros. Los datos quedan en la base de datos, pero desde el sistema no se pueden volver a mostrar.`}
          onClose={cerrar}
          onConfirmar={async () => {
            try {
              await plantillasService.eliminar(modal.plantilla.id);
            } catch (e) {
              return mensajeError(e, "No se pudo eliminar la plantilla.");
            }
            toast.success("Plantilla eliminada");
            terminar();
            return null;
          }}
        />
      )}
    </div>
  );
}
