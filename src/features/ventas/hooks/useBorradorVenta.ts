"use client";

import { useCallback, useEffect, useState } from "react";
import { borrarBorradorVenta, guardarBorradorVenta, leerBorradorVenta, type BorradorVenta } from "../lib/borradorVenta";

type Origen<T> = { form: T; firma: string };

type Opciones<T> = {
  idUsuario: string | null;
  idVenta: number | string;
  form: T;
  comentario: string;
  restaurar: (form: T, comentario: string) => void;
};

function camposModificados<T extends Record<string, string>>(original: T, datos: T): Partial<T> {
  return Object.fromEntries(Object.entries(datos).filter(([campo, valor]) => original[campo] !== valor)) as Partial<T>;
}

export function useBorradorVenta<T extends Record<string, string>>({ idUsuario, idVenta, form, comentario, restaurar }: Opciones<T>) {
  const [origen, setOrigen] = useState<Origen<T> | null>(null);
  const [pendiente, setPendiente] = useState<BorradorVenta<T> | null>(null);

  const preparar = useCallback(
    async (formServidor: T, firma: string) => {
      const guardado = idUsuario ? await leerBorradorVenta<T>(idUsuario, idVenta) : null;
      const aporta =
        guardado !== null &&
        (guardado.comentario.trim() !== "" ||
          Object.entries(camposModificados(guardado.original, guardado.datos)).some(([campo, valor]) => formServidor[campo] !== valor));
      return () => {
        setOrigen({ form: formServidor, firma });
        setPendiente(aporta ? guardado : null);
      };
    },
    [idUsuario, idVenta],
  );

  useEffect(() => {
    if (!idUsuario || !origen || pendiente) return;
    const hayCambios = comentario.trim() !== "" || Object.keys(camposModificados(origen.form, form)).length > 0;
    if (hayCambios) {
      void guardarBorradorVenta(idUsuario, idVenta, { firma: origen.firma, original: origen.form, datos: form, comentario });
    } else {
      void borrarBorradorVenta(idUsuario, idVenta);
    }
  }, [idUsuario, idVenta, origen, pendiente, form, comentario]);

  const recuperar = () => {
    if (!pendiente || !origen) return;
    restaurar({ ...origen.form, ...camposModificados(pendiente.original, pendiente.datos) }, pendiente.comentario);
    setPendiente(null);
  };

  const descartar = () => setPendiente(null);

  const eliminar = useCallback(async () => {
    if (idUsuario) await borrarBorradorVenta(idUsuario, idVenta);
  }, [idUsuario, idVenta]);

  return {
    pendiente,
    cambioDespues: pendiente !== null && origen !== null && pendiente.firma !== origen.firma,
    preparar,
    recuperar,
    descartar,
    eliminar,
  };
}
