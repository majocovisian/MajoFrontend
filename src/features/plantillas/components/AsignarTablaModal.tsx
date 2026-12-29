"use client";

import { useEffect, useState } from "react";
import { Check, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { mensajeError } from "@/features/bases/services/basesService";
import { Boton, CLASE_ETIQUETA, CLASE_INPUT, ModalVentas } from "@/features/ventas/components/ModalVentas";
import { SelectBuscable } from "@/features/ventas/components/SelectBuscable";
import { plantillasService, type Candidato, type Plantilla } from "../services/plantillasService";

type AsignarTablaModalProps = {
  plantilla: Plantilla;
  onClose: () => void;
  onCreada: () => void;
};

export function AsignarTablaModal({ plantilla, onClose, onCreada }: AsignarTablaModalProps) {
  const [candidatos, setCandidatos] = useState<Candidato[] | null>(null);
  const [persona, setPersona] = useState("");
  const [nombre, setNombre] = useState("");
  const [nombreEscrito, setNombreEscrito] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    plantillasService
      .candidatos(plantilla.id)
      .then((lista) => vigente && setCandidatos(lista))
      .catch((e) => vigente && setError(mensajeError(e, "No se pudo cargar la lista de personas.")));
    return () => {
      vigente = false;
    };
  }, [plantilla.id]);

  const elegir = (valor: string) => {
    setPersona(valor);
    const elegido = candidatos?.find((c) => String(c.id) === valor);
    if (!nombreEscrito && elegido) setNombre(`${plantilla.nombre} - ${elegido.nombre}`.slice(0, 60));
  };

  const crear = async () => {
    setGuardando(true);
    setError(null);
    try {
      await plantillasService.crearTabla(plantilla.id, { nombre, id_responsable: Number(persona) });
      toast.success(`Tabla "${nombre.trim()}" creada`);
      onCreada();
    } catch (e) {
      setError(mensajeError(e, "No se pudo crear la tabla."));
      setGuardando(false);
    }
  };

  return (
    <ModalVentas
      icono={UserPlus}
      titulo="Asignar tabla"
      descripcion={`Se crea una tabla de ${plantilla.nombre} y la persona elegida la verá en sus ventas`}
      ancho="sm:max-w-lg"
      bloqueado={guardando}
      error={error}
      onClose={onClose}
      acciones={
        <>
          <Boton onClick={onClose} disabled={guardando}>
            Cancelar
          </Boton>
          <Boton tono="primario" icono={Check} cargando={guardando} disabled={!persona || !nombre.trim()} onClick={() => void crear()}>
            Crear tabla
          </Boton>
        </>
      }
    >
      {candidatos?.length === 0 ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          Todos los asesores ya tienen su tabla {plantilla.nombre}. Para que otra persona la use, entra en el panel y abre &quot;Permisos&quot;.
        </p>
      ) : (
        <>
          <div>
            <span className={CLASE_ETIQUETA}>Persona asignada</span>
            <SelectBuscable
              value={persona}
              onChange={elegir}
              opciones={[
                { value: "", label: candidatos ? "Seleccionar persona" : "Cargando…" },
                ...(candidatos ?? []).map((c) => ({ value: String(c.id), label: c.cargo ? `${c.nombre} · ${c.cargo.replaceAll("_", " ")}` : c.nombre })),
              ]}
              placeholderBusqueda="Buscar persona…"
            />
          </div>
          <label className="block">
            <span className={CLASE_ETIQUETA}>Nombre de la tabla</span>
            <input
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);
                setNombreEscrito(e.target.value !== "");
              }}
              maxLength={60}
              placeholder={`Ej. ${plantilla.nombre} - María`}
              className={CLASE_INPUT}
            />
          </label>
        </>
      )}
    </ModalVentas>
  );
}
