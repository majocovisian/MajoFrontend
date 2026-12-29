"use client";

import { useCallback, useEffect, useState } from "react";
import { BadgeCheck, Loader2, UserRoundPlus, UserRoundX } from "lucide-react";
import { CargoAsesor } from "@/features/bases/components/AsesorSelect";
import { mensajeError } from "@/features/bases/services/basesService";
import { getInitials } from "@/lib/media";
import { vendedoresVodafoneService, type CandidatoVendedor } from "../services/vendedoresVodafoneService";
import { Boton, CLASE_ETIQUETA, ModalVentas } from "./ModalVentas";
import { SelectBuscable } from "./SelectBuscable";
import { aEstados, SelectorSeguimientos, type EstadosElegidos } from "./SelectorSeguimientos";

export function VendedoresVodafoneModal({ onClose }: { onClose: () => void }) {
  const [empleados, setEmpleados] = useState<CandidatoVendedor[] | null>(null);
  const [elegido, setElegido] = useState("");
  const [estados, setEstados] = useState<EstadosElegidos>(null);
  const [editados, setEditados] = useState<Record<number, EstadosElegidos>>({});
  const [guardando, setGuardando] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(
    () =>
      vendedoresVodafoneService
        .listar()
        .then(setEmpleados)
        .catch((e) => setError(mensajeError(e, "No se pudo cargar la lista de empleados."))),
    [],
  );

  useEffect(() => {
    void recargar();
  }, [recargar]);

  const cambiar = async (id: number, activo: boolean, seguimientos: EstadosElegidos = null) => {
    setGuardando(id);
    setError(null);
    try {
      await vendedoresVodafoneService.cambiar(id, activo, seguimientos ?? []);
      await recargar();
      setElegido("");
      setEstados(null);
    } catch (e) {
      setError(mensajeError(e, "No se pudo guardar el permiso."));
    } finally {
      setGuardando(null);
    }
  };

  const descartar = (id: number) => setEditados(({ [id]: _, ...resto }) => resto);

  const guardarEstados = async (id: number) => {
    const nuevos = editados[id];
    if (nuevos === undefined) return;
    if (nuevos?.length !== 0) await cambiar(id, true, nuevos);
    descartar(id);
  };

  const vendedores = (empleados ?? []).filter((e) => e.vendedor);
  const opciones = [
    { value: "", label: "Seleccionar empleado" },
    ...(empleados ?? [])
      .filter((e) => !e.vendedor)
      .map((e) => ({
        value: String(e.id),
        label: e.nombre,
        busqueda: e.cargo ?? "",
        detalle: e.cargo ? <CargoAsesor cargo={e.cargo} /> : undefined,
      })),
  ];

  return (
    <ModalVentas
      icono={BadgeCheck}
      titulo="Vendedores Vodafone"
      descripcion="Ven las Ventas Canceladas Generales en los estados que elijas, sin editarlas. Las tablas compartidas se configuran aparte."
      ancho="sm:max-w-lg"
      bloqueado={guardando !== null}
      error={error}
      onClose={onClose}
      acciones={
        <Boton onClick={onClose} disabled={guardando !== null}>
          Cerrar
        </Boton>
      }
    >
      <div>
        <span className={CLASE_ETIQUETA}>Dar permiso a</span>
        <div className="flex gap-2">
          <div className="min-w-0 flex-1">
            <SelectBuscable
              value={elegido}
              onChange={setElegido}
              opciones={opciones}
              placeholderBusqueda="Buscar empleado..."
              deshabilitado={!empleados || guardando !== null}
            />
          </div>
          <Boton
            tono="primario"
            icono={UserRoundPlus}
            cargando={guardando !== null && String(guardando) === elegido}
            disabled={!elegido || estados?.length === 0 || guardando !== null}
            onClick={() => void cambiar(Number(elegido), true, estados)}
          >
            Agregar
          </Boton>
        </div>
      </div>

      <div>
        <span className={CLASE_ETIQUETA}>Estados que podrá ver</span>
        <SelectorSeguimientos value={estados} onChange={setEstados} deshabilitado={!elegido || guardando !== null} />
      </div>

      <div>
        <span className={CLASE_ETIQUETA}>Con permiso ({vendedores.length})</span>
        {!empleados ? (
          <div className="flex justify-center py-6">
            <Loader2 size={18} className="animate-spin text-[#0061bd]" aria-label="Cargando" />
          </div>
        ) : vendedores.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 py-6 text-center text-xs font-semibold text-slate-400 dark:border-slate-700">
            Todavía nadie tiene este permiso.
          </p>
        ) : (
          <ul className="space-y-2">
            {vendedores.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 px-3 py-2.5 dark:border-slate-700">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#004a99] text-[11px] font-bold text-white">
                  {getInitials(v.nombre)}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-xs font-black uppercase text-slate-900 dark:text-white">{v.nombre}</span>
                  {v.cargo && <CargoAsesor cargo={v.cargo} />}
                </span>
                <Boton
                  icono={UserRoundX}
                  cargando={guardando === v.id}
                  disabled={guardando !== null}
                  onClick={() => void cambiar(v.id, false)}
                >
                  Quitar
                </Boton>
                <div className="w-full">
                  <SelectorSeguimientos
                    value={v.id in editados ? editados[v.id] : aEstados(v.seguimientos)}
                    onChange={(valor) => setEditados((previos) => ({ ...previos, [v.id]: valor }))}
                    onCerrar={() => void guardarEstados(v.id)}
                    deshabilitado={guardando !== null}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ModalVentas>
  );
}
