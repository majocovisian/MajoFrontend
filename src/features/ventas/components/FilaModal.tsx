"use client";

import { useEffect, useState } from "react";
import { Check, ClipboardList } from "lucide-react";
import { mensajeError } from "@/features/bases/services/basesService";
import { useOpcionesCatalogo } from "../hooks/useOpcionesCatalogo";
import { ETAPA_REGISTRO } from "../lib/columnas";
import { tablasService, type ColumnaTabla, type FilaTabla, type Persona, type TablaVentas } from "../services/tablasService";
import { Boton, CLASE_ETIQUETA, CLASE_INPUT, ModalVentas } from "./ModalVentas";
import { SelectBuscable } from "./SelectBuscable";

type FilaModalProps = {
  tabla: TablaVentas;
  fila: FilaTabla | null;
  /** Muestra solo las columnas de esta etapa. */
  etapa?: string;
  usuario: Persona;
  eligeResponsable: boolean;
  onClose: () => void;
  onGuardada: () => void;
};

export function FilaModal({ tabla, fila, etapa, usuario, eligeResponsable, onClose, onGuardada }: FilaModalProps) {
  const [datos, setDatos] = useState<Record<string, string>>(fila?.datos ?? {});
  const [responsable, setResponsable] = useState(fila?.usuario.id ?? usuario.id);
  const [responsables, setResponsables] = useState<Persona[]>([fila?.usuario ?? usuario]);
  const [personas, setPersonas] = useState<string[]>([]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const columnas = tabla.columnas.filter((c) => c.etapa === etapa);
  const catalogos = useOpcionesCatalogo(columnas.map((c) => c.catalogo));
  const idPersona = columnas.find((c) => c.tipo === "usuario")?.id;
  const esRegistro = !etapa || etapa === ETAPA_REGISTRO;
  const muestraResponsable = esRegistro && !tabla.responsable && (eligeResponsable || tabla.tipo === "subida");

  const opcionesDe = ({ tipo, catalogo, opciones }: ColumnaTabla): OpcionColumna[] | undefined => {
    if (tipo === "seleccion") return (catalogos[catalogo ?? ""] ?? []).map((nombre) => ({ nombre }));
    if (tipo === "usuario") return personas.map((nombre) => ({ nombre }));
    return opciones;
  };

  useEffect(() => {
    if (!eligeResponsable || !esRegistro) return;
    let vigente = true;
    tablasService
      .responsables(tabla.id)
      .then((lista) => {
        if (!vigente) return;
        setResponsables((previos) => [...lista, ...previos.filter((p) => !lista.some((l) => l.id === p.id))]);
      })
      .catch((e) => vigente && setError(mensajeError(e, "No se pudo cargar la lista de asesores.")));
    return () => {
      vigente = false;
    };
  }, [eligeResponsable, esRegistro, tabla.id]);

  useEffect(() => {
    if (!idPersona) return;
    let vigente = true;
    tablasService
      .personas(tabla.id)
      .then((lista) => {
        if (!vigente) return;
        setPersonas([...new Set(lista.map((p) => p.nombre))]);
        const yo = lista.find((p) => p.id === usuario.id)?.nombre ?? "";
        setDatos((previos) => (previos[idPersona] ? previos : { ...previos, [idPersona]: yo }));
      })
      .catch((e) => vigente && setError(mensajeError(e, "No se pudo cargar la lista de empleados.")));
    return () => {
      vigente = false;
    };
  }, [idPersona, tabla.id, usuario.id]);

  const guardar = async () => {
    // Solo lo modificado, para no pisar lo que otra persona haya cambiado mientras tanto.
    const cambios = Object.fromEntries(
      columnas.map((c) => [c.id, (datos[c.id] ?? "").trim()]).filter(([id, valor]) => valor !== (fila?.datos[id] ?? "")),
    );
    const cambiaResponsable = responsable !== (fila?.usuario.id ?? usuario.id);
    if (fila && !cambiaResponsable && Object.keys(cambios).length === 0) return onClose();
    setGuardando(true);
    setError(null);
    try {
      await tablasService.guardarFila(tabla.id, fila?.id ?? null, {
        datos: cambios,
        ...(cambiaResponsable ? { id_usuario: responsable } : {}),
      });
      onGuardada();
    } catch (e) {
      setError(mensajeError(e, "No se pudo guardar el registro."));
      setGuardando(false);
    }
  };

  return (
    <ModalVentas
      icono={ClipboardList}
      titulo={!fila ? "Nuevo registro" : esRegistro ? "Editar registro" : etapa}
      descripcion={fila?.datos.cliente ? `${tabla.nombre} · ${fila.datos.cliente}` : tabla.nombre}
      ancho="sm:max-w-3xl"
      bloqueado={guardando}
      error={error}
      onClose={onClose}
      acciones={
        <>
          <Boton onClick={onClose} disabled={guardando}>
            Cancelar
          </Boton>
          <Boton tono="primario" icono={Check} cargando={guardando} onClick={() => void guardar()}>
            Guardar
          </Boton>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {muestraResponsable && (
          <div className="sm:col-span-2">
            <span className={CLASE_ETIQUETA}>{etiquetaResponsable(tabla)}</span>
            <SelectBuscable
              value={String(responsable)}
              onChange={(valor) => setResponsable(Number(valor))}
              opciones={responsables.map((r) => ({ value: String(r.id), label: r.nombre }))}
              placeholderBusqueda="Buscar persona con acceso..."
              deshabilitado={!eligeResponsable}
            />
          </div>
        )}
        {columnas.map((columna) => (
          <CampoColumna
            key={columna.id}
            columna={columna}
            valor={datos[columna.id] ?? ""}
            opciones={opcionesDe(columna)}
            onChange={(valor) => setDatos((previos) => ({ ...previos, [columna.id]: valor }))}
          />
        ))}
      </div>
    </ModalVentas>
  );
}

type OpcionColumna = { nombre: string; color?: string };

export const etiquetaResponsable = (tabla: TablaVentas) => (tabla.tipo === "subida" ? "Teleoperador" : "Asesor / agente");

const aOpcion = ({ nombre, color }: OpcionColumna) => ({
  value: nombre,
  label: nombre,
  icono: color && <span className="h-3 w-3 shrink-0 rounded-full ring-1 ring-black/20" style={{ backgroundColor: color }} />,
});

type CampoColumnaProps = {
  columna: ColumnaTabla;
  valor: string;
  opciones?: OpcionColumna[];
  onChange: (valor: string) => void;
};

function CampoColumna({ columna, valor, opciones, onChange }: CampoColumnaProps) {
  const etiqueta = columna.obligatoria ? `${columna.nombre} *` : columna.nombre;

  if (opciones) {
    const lista = valor && !opciones.some((o) => o.nombre === valor) ? [{ nombre: valor }, ...opciones] : opciones;
    return (
      <div>
        <span className={CLASE_ETIQUETA}>{etiqueta}</span>
        <SelectBuscable
          value={valor}
          onChange={onChange}
          opciones={[{ value: "", label: "Sin seleccionar" }, ...lista.map(aOpcion)]}
          placeholderBusqueda="Buscar opción..."
        />
      </div>
    );
  }
  if (columna.tipo === "comentario") {
    return (
      <label className="block sm:col-span-2">
        <span className={CLASE_ETIQUETA}>{etiqueta}</span>
        <textarea value={valor} onChange={(e) => onChange(e.target.value)} maxLength={2000} rows={3} className={`${CLASE_INPUT} h-auto resize-none py-2`} />
      </label>
    );
  }
  return (
    <label className="block">
      <span className={CLASE_ETIQUETA}>{etiqueta}</span>
      <input value={valor} onChange={(e) => onChange(e.target.value)} maxLength={500} className={CLASE_INPUT} />
    </label>
  );
}
