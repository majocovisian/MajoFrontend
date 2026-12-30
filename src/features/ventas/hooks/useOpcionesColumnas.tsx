"use client";

import { useEffect, useState } from "react";
import { mensajeError } from "@/features/bases/services/basesService";
import { tablasService, type ColumnaTabla, type Persona } from "../services/tablasService";
import { useOpcionesCatalogo } from "./useOpcionesCatalogo";

export type OpcionColumna = { nombre: string; color?: string };

export const aOpcion = ({ nombre, color }: OpcionColumna) => ({
  value: nombre,
  label: nombre,
  icono: color && <span className="h-3 w-3 shrink-0 rounded-full ring-1 ring-black/20" style={{ backgroundColor: color }} />,
});

export function useOpcionesColumnas(idTabla: number, columnas: ColumnaTabla[]) {
  const catalogos = useOpcionesCatalogo(columnas.map((c) => c.catalogo));
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [error, setError] = useState<string | null>(null);
  const pidePersonas = columnas.some((c) => c.tipo === "usuario");

  useEffect(() => {
    if (!pidePersonas) return;
    let vigente = true;
    tablasService
      .personas(idTabla)
      .then((lista) => vigente && setPersonas(lista))
      .catch((e) => vigente && setError(mensajeError(e, "No se pudo cargar la lista de empleados.")));
    return () => {
      vigente = false;
    };
  }, [pidePersonas, idTabla]);

  const opcionesDe = ({ tipo, catalogo, opciones }: ColumnaTabla): OpcionColumna[] | undefined => {
    if (tipo === "seleccion") return (catalogos[catalogo ?? ""] ?? []).map((nombre) => ({ nombre }));
    if (tipo === "usuario") return [...new Set(personas.map((p) => p.nombre))].map((nombre) => ({ nombre }));
    return opciones;
  };

  return { opcionesDe, personas, error };
}
