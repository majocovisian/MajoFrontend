"use client";

import { useCallback, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Check, Download, FileSpreadsheet, LayoutTemplate, Plus, Trash2 } from "lucide-react";
import { validarArchivo } from "@/features/bases/lib/leerExcelBase";
import { mensajeError } from "@/features/bases/services/basesService";
import { useOpcionesCatalogo } from "@/features/ventas/hooks/useOpcionesCatalogo";
import { CATALOGOS_COLUMNA, claveNombre, columnasDesdeExcel, descargarPlantilla, MAXIMO_COLUMNAS } from "@/features/ventas/lib/excelTabla";
import { nuevoIdColumna, type ColumnaTabla, type TipoColumna } from "@/features/ventas/services/tablasService";
import { useConsultaVentas } from "../hooks/useConsultaVentas";
import { plantillasService, type Plantilla } from "../services/plantillasService";
import { Boton, CLASE_ETIQUETA, CLASE_INPUT, ModalVentas } from "@/features/ventas/components/ModalVentas";
import { PALETA, PATRON_COLOR, SelectorColor } from "@/features/ventas/components/SelectorColor";

const TIPOS: { value: TipoColumna; label: string }[] = [
  { value: "texto", label: "Caja de texto" },
  { value: "seleccion", label: "Seleccionable" },
  { value: "comentario", label: "Caja de comentario" },
];

const columnaVacia = (): ColumnaTabla => ({ id: nuevoIdColumna(), nombre: "", tipo: "texto" });

type PlantillaFormProps = {
  tabla: Plantilla | null;
  onVolver: () => void;
  onGuardada: () => void;
};

export function PlantillaForm({ tabla, onVolver, onGuardada }: PlantillaFormProps) {
  const esFija = !!tabla && tabla.tipo !== "personalizada";
  const [nombre, setNombre] = useState(tabla?.nombre ?? "");
  const [color, setColor] = useState(tabla?.color ?? PALETA[2]);
  const [idCampana, setIdCampana] = useState(tabla?.id_campana ?? null);
  const { datos: campanas } = useConsultaVentas(useCallback(() => plantillasService.campanas(), []));
  const [columnas, setColumnas] = useState<ColumnaTabla[]>(() => tabla?.columnas ?? [columnaVacia()]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const archivo = useRef<HTMLInputElement>(null);
  const opciones = useOpcionesCatalogo(columnas.map((c) => c.catalogo));

  const conNombre = columnas.filter((c) => c.nombre.trim());
  const quitadas = (tabla?.columnas ?? []).filter((c) => !columnas.some((actual) => actual.id === c.id));

  const cambiar = (id: string, cambios: Partial<ColumnaTabla>) =>
    setColumnas((previas) => previas.map((c) => (c.id === id ? { ...c, ...cambios } : c)));

  const mover = (indice: number, salto: number) =>
    setColumnas((previas) => {
      const lista = [...previas];
      [lista[indice], lista[indice + salto]] = [lista[indice + salto], lista[indice]];
      return lista;
    });

  const importar = async (elegido: File | undefined) => {
    if (!elegido) return;
    const problema = validarArchivo(elegido);
    if (problema) return setError(problema);
    try {
      const nuevas = await columnasDesdeExcel(elegido, conNombre);
      setColumnas([...conNombre, ...nuevas]);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo leer el archivo.");
    }
  };

  const problema = () => {
    if (!nombre.trim()) return "Escribe el nombre de la tabla.";
    if (!PATRON_COLOR.test(color)) return "Elige un color válido.";
    if (esFija) return null;
    if (columnas.length === 0) return "Agrega al menos una columna.";
    if (conNombre.length !== columnas.length) return "Todas las columnas necesitan un nombre.";
    if (new Set(columnas.map((c) => claveNombre(c.nombre))).size !== columnas.length) return "Hay columnas con el mismo nombre.";
    if (columnas.some((c) => c.tipo === "seleccion" && !c.catalogo)) return "Elige la sección de cada columna seleccionable.";
    return null;
  };

  const guardar = async () => {
    const pendiente = problema();
    setError(pendiente);
    if (pendiente) return;
    setGuardando(true);
    try {
      await plantillasService.guardar(tabla?.id ?? null, { nombre, color, id_campana: idCampana, ...(esFija ? {} : { columnas }) });
      onGuardada();
    } catch (e) {
      setError(mensajeError(e, "No se pudo guardar la plantilla."));
      setGuardando(false);
    }
  };

  return (
    <ModalVentas
      icono={LayoutTemplate}
      titulo={tabla ? `Editar ${tabla.nombre}` : "Nueva plantilla"}
      descripcion="Define las columnas que tendrán las tablas creadas con esta plantilla"
      ancho="sm:max-w-3xl"
      bloqueado={guardando}
      error={error}
      onClose={onVolver}
      acciones={
        <>
          <Boton onClick={onVolver} disabled={guardando}>
            Volver
          </Boton>
          <Boton tono="primario" icono={Check} cargando={guardando} onClick={() => void guardar()}>
            {tabla ? "Guardar cambios" : "Crear plantilla"}
          </Boton>
        </>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={CLASE_ETIQUETA}>Nombre de la plantilla</span>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={60} placeholder="Ej. Ventas Orange" className={CLASE_INPUT} />
        </label>
        <SelectorColor color={color} onChange={setColor} />
        <label className="block">
          <span className={CLASE_ETIQUETA}>Campaña</span>
          <select value={idCampana ?? ""} onChange={(e) => setIdCampana(e.target.value ? Number(e.target.value) : null)} className={CLASE_INPUT}>
            <option value="">Sin campaña</option>
            {(campanas ?? [])
              .filter((c) => c.activo || c.id === idCampana)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
          </select>
        </label>
      </div>

      {esFija ? (
        <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
          Las columnas de {tabla.nombre} son fijas porque sus funciones dependen de ellas. Aquí puedes cambiar su nombre y su color.
        </p>
      ) : (
        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-black uppercase text-slate-900 dark:text-white">Columnas ({columnas.length})</h3>
            <div className="flex flex-wrap gap-2">
              <input
                ref={archivo}
                type="file"
                accept=".xlsx,.csv"
                className="hidden"
                aria-label="Archivo de Excel"
                onChange={(e) => {
                  void importar(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <Boton icono={Download} disabled={conNombre.length === 0} onClick={() => void descargarPlantilla(nombre, conNombre)}>
                Descargar
              </Boton>
              <Boton icono={FileSpreadsheet} onClick={() => archivo.current?.click()}>
                Adjuntar Excel
              </Boton>
            </div>
          </div>

          <ol className="space-y-2">
            {columnas.map((columna, indice) => (
              <li key={columna.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
                <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                  <input
                    value={columna.nombre}
                    onChange={(e) => cambiar(columna.id, { nombre: e.target.value })}
                    maxLength={60}
                    placeholder="Nombre de la columna"
                    aria-label={`Nombre de la columna ${indice + 1}`}
                    className={CLASE_INPUT}
                  />
                  <select
                    value={columna.tipo}
                    onChange={(e) => cambiar(columna.id, { tipo: e.target.value as TipoColumna, catalogo: undefined })}
                    aria-label={`Tipo de la columna ${indice + 1}`}
                    className={`${CLASE_INPUT} sm:w-48 sm:shrink-0`}
                  >
                    {TIPOS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <div className="flex shrink-0">
                    <BotonIcono etiqueta="Subir columna" icono={ArrowUp} disabled={indice === 0} onClick={() => mover(indice, -1)} />
                    <BotonIcono etiqueta="Bajar columna" icono={ArrowDown} disabled={indice === columnas.length - 1} onClick={() => mover(indice, 1)} />
                    <BotonIcono etiqueta="Quitar columna" icono={Trash2} onClick={() => setColumnas(columnas.filter((c) => c.id !== columna.id))} />
                  </div>
                </div>
                {columna.tipo === "seleccion" && (
                  <div className="mt-2">
                    <select
                      value={columna.catalogo ?? ""}
                      onChange={(e) => cambiar(columna.id, { catalogo: (e.target.value || undefined) as ColumnaTabla["catalogo"] })}
                      aria-label={`Sección de Formularios RRHH de la columna ${indice + 1}`}
                      className={CLASE_INPUT}
                    >
                      <option value="">Elige una sección de Formularios RRHH</option>
                      {[...new Set(CATALOGOS_COLUMNA.map((c) => c.group))].map((grupo) => (
                        <optgroup key={grupo} label={grupo}>
                          {CATALOGOS_COLUMNA.filter((c) => c.group === grupo).map((c) => (
                            <option key={c.key} value={c.key}>
                              {c.label}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    {columna.catalogo && opciones[columna.catalogo] && (
                      <p className="mt-1.5 line-clamp-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {opciones[columna.catalogo].length
                          ? `${opciones[columna.catalogo].length} opciones: ${opciones[columna.catalogo].join(", ")}`
                          : "Esta sección aún no tiene opciones."}
                      </p>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ol>

          <div className="mt-3">
            <Boton icono={Plus} disabled={columnas.length >= MAXIMO_COLUMNAS} onClick={() => setColumnas([...columnas, columnaVacia()])}>
              Agregar columna
            </Boton>
          </div>
          {quitadas.length > 0 && (
            <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              Al guardar dejarán de verse los datos de: <b>{quitadas.map((c) => c.nombre).join(", ")}</b>. Crear otra columna con el mismo nombre no los recupera.
            </p>
          )}
        </section>
      )}
    </ModalVentas>
  );
}

function BotonIcono({
  etiqueta,
  icono: Icono,
  disabled = false,
  onClick,
}: {
  etiqueta: string;
  icono: typeof ArrowUp;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={etiqueta}
      title={etiqueta}
      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-700"
    >
      <Icono size={15} />
    </button>
  );
}
