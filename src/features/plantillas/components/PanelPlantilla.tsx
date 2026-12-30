"use client";

import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import { useCallback, useState } from "react";
import Link from "next/link";
import { Eye, ShieldCheck, Trash2, UserPlus, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { mensajeError } from "@/features/bases/services/basesService";
import { ConfirmarEliminar } from "@/features/ventas/components/ConfirmarEliminar";
import { seccionesDe } from "@/features/ventas/lib/secciones";
import { getInitials } from "@/lib/media";
import { useConsultaVentas } from "../hooks/useConsultaVentas";
import { plantillasService, type TablaDePlantilla } from "../services/plantillasService";
import { AsignarTablaModal } from "./AsignarTablaModal";
import { Aviso, BotonSoloIcono, CLASE_BOTON_FILA, CLASE_BOTON_PRINCIPAL, Volver } from "./comunes";
import { PermisosTablaModal } from "./PermisosTablaModal";

type Modal = { tipo: "asignar" } | { tipo: "permisos" | "quitar"; tabla: TablaDePlantilla };

export function PanelPlantilla({ id }: { id: number }) {
  const consulta = useCallback(
    () => Promise.all([plantillasService.listar(), plantillasService.tablas(id)]).then(([lista, tablas]) => ({ plantilla: lista.find((p) => p.id === id), tablas })),
    [id],
  );
  const { datos, error, recargar } = useConsultaVentas(consulta);
  const [modal, setModal] = useState<Modal | null>(null);
  const cerrar = () => setModal(null);
  const plantilla = datos?.plantilla;

  return (
    <div className="h-full w-full space-y-6 p-6">
      <Volver href="/plantillas" texto="Plantillas" />

      {!datos || !plantilla ? (
        <Aviso>{error ?? (datos ? "Esta plantilla ya no existe." : "Cargando panel…")}</Aviso>
      ) : (
        <>
          <header className="flex flex-wrap items-center justify-between gap-3 border-b-4 pb-4" style={{ borderColor: plantilla.color }}>
            <div>
              <h1 className="text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">{plantilla.nombre}</h1>
              <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-300">
                {datos.tablas.length} tabla{datos.tablas.length === 1 ? "" : "s"} creada{datos.tablas.length === 1 ? "" : "s"} con esta plantilla
              </p>
            </div>
            <button type="button" onClick={() => setModal({ tipo: "asignar" })} className={CLASE_BOTON_PRINCIPAL}>
              <UserPlus size={14} />
              Asignar tabla
            </button>
          </header>

          {datos.tablas.length === 0 ? (
            <Aviso>Aún no hay tablas. Pulsa &quot;Asignar tabla&quot; para crear la primera.</Aviso>
          ) : (
            <ul className="space-y-3">
              {datos.tablas.map((tabla) => (
                <li key={tabla.id} className="flex flex-wrap items-center gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#004a99] text-[11px] font-bold text-white">
                    {tabla.responsable ? getInitials(tabla.responsable.nombre) : <UsersRound size={16} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-black uppercase text-slate-900 dark:text-white">{tabla.nombre}</p>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {tabla.responsable ? `Asignada a ${tabla.responsable.nombre}` : "Tabla general"} <EtiquetaVendedorVodafone id={tabla.responsable?.id} className="mx-1" />
                      {tabla.compartida > 0 && ` · compartida con ${tabla.compartida}`}
                    </p>
                  </div>
                  <BotonSoloIcono etiqueta={`Quitar ${tabla.nombre}`} icono={Trash2} peligro onClick={() => setModal({ tipo: "quitar", tabla })} />
                  <div className="flex gap-2">
                    {seccionesDe(plantilla.tipo).length === 1 && (
                      <button type="button" onClick={() => setModal({ tipo: "permisos", tabla })} className={CLASE_BOTON_FILA}>
                        <ShieldCheck size={14} />
                        Permisos
                      </button>
                    )}
                    <Link href={`/plantillas/${id}/${tabla.id}`} className={CLASE_BOTON_PRINCIPAL}>
                      <Eye size={14} />
                      Ver tabla
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {modal?.tipo === "asignar" && (
            <AsignarTablaModal
              plantilla={plantilla}
              onClose={cerrar}
              onCreada={() => {
                cerrar();
                void recargar();
              }}
            />
          )}
          {modal?.tipo === "permisos" && <PermisosTablaModal tabla={modal.tabla} seccion="general" subida={plantilla.tipo === "subida"} onClose={cerrar} />}
          {modal?.tipo === "quitar" && (
            <ConfirmarEliminar
              titulo={`¿Quitar la tabla ${modal.tabla.nombre}?`}
              descripcion={
                plantilla.tipo === "vodafone"
                  ? "La persona y quienes la compartían dejarán de verla. Los clientes no se borran: al volver a asignarle una tabla reaparecen."
                  : "Dejará de verse junto con sus registros. Los datos quedan en la base de datos, pero desde el sistema no se pueden volver a mostrar."
              }
              onClose={cerrar}
              onConfirmar={async () => {
                try {
                  await plantillasService.quitarTabla(modal.tabla.id);
                } catch (e) {
                  return mensajeError(e, "No se pudo quitar la tabla.");
                }
                toast.success("Tabla quitada");
                cerrar();
                void recargar();
                return null;
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
