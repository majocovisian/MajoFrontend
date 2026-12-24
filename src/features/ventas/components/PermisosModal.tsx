"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { mensajeError } from "@/features/bases/services/basesService";
import { cn } from "@/lib/utils";
import { claveNombre } from "../lib/excelTabla";
import { tablasService, type NivelAcceso, type PermisosUsuario, type TablaVentas } from "../services/tablasService";
import { Boton, CLASE_INPUT, ModalVentas } from "./ModalVentas";

const NIVELES: { value: NivelAcceso; label: string }[] = [
  { value: "ninguno", label: "Sin acceso" },
  { value: "ver", label: "Ver" },
  { value: "editar", label: "Editar" },
];

export function PermisosModal({ tablas, onClose }: { tablas: TablaVentas[]; onClose: () => void }) {
  const [usuarios, setUsuarios] = useState<PermisosUsuario[] | null>(null);
  const [elegido, setElegido] = useState<number | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [guardando, setGuardando] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    tablasService
      .permisos()
      .then((lista) => vigente && setUsuarios(lista))
      .catch((e) => vigente && setError(mensajeError(e, "No se pudieron cargar los empleados.")));
    return () => {
      vigente = false;
    };
  }, []);

  const visibles = useMemo(() => {
    const termino = claveNombre(busqueda);
    return (usuarios ?? []).filter((u) => claveNombre(`${u.nombre} ${u.cargo ?? ""} ${u.rol}`).includes(termino));
  }, [usuarios, busqueda]);
  const usuario = usuarios?.find((u) => u.id === elegido);

  const cambiar = async (idTabla: number, nivel: NivelAcceso) => {
    if (!usuario || usuario.niveles[idTabla] === nivel) return;
    setGuardando(idTabla);
    setError(null);
    try {
      await tablasService.guardarPermiso({ id_tabla: idTabla, id_usuario: usuario.id, nivel });
      setUsuarios((previos) =>
        (previos ?? []).map((u) => (u.id === usuario.id ? { ...u, niveles: { ...u.niveles, [idTabla]: nivel } } : u)),
      );
    } catch (e) {
      setError(mensajeError(e, "No se pudo guardar el permiso."));
    } finally {
      setGuardando(null);
    }
  };

  return (
    <ModalVentas
      icono={ShieldCheck}
      titulo="Permisos de ventas"
      descripcion="Elige a una persona y qué puede hacer en cada tabla. Los cambios se guardan al instante"
      ancho="sm:max-w-4xl"
      error={error}
      onClose={onClose}
      acciones={<Boton onClick={onClose}>Cerrar</Boton>}
    >
      <div className="grid gap-5 md:grid-cols-[17rem_1fr]">
        <div>
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar empleado..."
            aria-label="Buscar empleado"
            className={CLASE_INPUT}
          />
          <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto md:max-h-96">
            {visibles.map((u) => (
              <li key={u.id}>
                <button
                  type="button"
                  onClick={() => setElegido(u.id)}
                  aria-pressed={u.id === elegido}
                  className={cn(
                    "w-full rounded-lg px-3 py-2 text-left transition-colors",
                    u.id === elegido ? "bg-[#004a99] text-white" : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
                  )}
                >
                  <span className="block truncate text-xs font-bold">{u.nombre}</span>
                  <span className="block truncate text-[10px] font-semibold opacity-70">{u.cargo ?? u.rol}</span>
                </button>
              </li>
            ))}
          </ul>
          {!usuarios && !error && <Loader2 size={16} className="mx-auto mt-4 animate-spin text-slate-400" aria-label="Cargando" />}
          {usuarios && visibles.length === 0 && <p className="py-4 text-center text-xs text-slate-400">No se encontró a nadie.</p>}
        </div>

        {usuario ? (
          <ul className="space-y-2">
            {tablas.map((tabla) => {
              const actual = usuario.niveles[tabla.id];
              return (
                <li key={tabla.id} className="rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-700">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
                      <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: tabla.color }} />
                      <span className="truncate">{tabla.nombre}</span>
                      {guardando === tabla.id && <Loader2 size={13} className="animate-spin text-slate-400" />}
                    </span>
                    {actual !== null && (
                      <div role="group" aria-label={`Permiso en ${tabla.nombre}`} className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                        {NIVELES.map((nivel) => (
                          <button
                            key={nivel.value}
                            type="button"
                            disabled={guardando !== null}
                            onClick={() => void cambiar(tabla.id, nivel.value)}
                            aria-pressed={actual === nivel.value}
                            className={cn(
                              "h-8 rounded-lg px-3 text-[11px] font-black uppercase transition-colors",
                              actual === nivel.value ? "bg-[#004a99] text-white shadow-sm" : "text-slate-500 hover:text-[#004a99] dark:text-slate-400",
                            )}
                          >
                            {nivel.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {tabla.tipo === "vodafone" && (
                    <p className="mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {actual === null
                        ? "Solo para asesores y supervisores: los clientes de Vodafone se reparten entre asesores."
                        : usuario.rol === "Supervisor"
                          ? "Verá las ventas de su equipo."
                          : "Verá sus propias ventas. Con Editar también tendrá acceso a Base Vodafone."}
                    </p>
                  )}
                  {tabla.tipo === "subida" && (
                    <p className="mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Tabla compartida: verá los registros de todos. Con Editar también podrá registrar llamadas en ellos.
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="flex min-h-32 items-center justify-center rounded-xl border border-dashed border-slate-200 text-sm font-medium text-slate-400 dark:border-slate-700">
            Elige a una persona de la lista
          </p>
        )}
      </div>
    </ModalVentas>
  );
}
