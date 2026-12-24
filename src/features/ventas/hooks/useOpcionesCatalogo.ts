"use client";

import { useEffect, useState } from "react";
import { formulariosService } from "@/features/formularios-rrhh/services/formulariosService";
import type { BackendCatalogoItem } from "@/types/catalogo.types";

/** Opciones activas de cada sección de Formularios RRHH pedida. */
export function useOpcionesCatalogo(claves: (string | undefined)[]) {
  const [opciones, setOpciones] = useState<Record<string, string[]>>({});
  const pedidas = [...new Set(claves.filter(Boolean))].sort().join(",");

  useEffect(() => {
    if (!pedidas) return;
    let vigente = true;
    void Promise.all(
      pedidas.split(",").map(async (clave) => {
        const items: BackendCatalogoItem[] = await formulariosService.getCatalogo(`/catalogos/${clave}`);
        return [clave, items.filter((i) => i.activo !== false).map((i) => i.nombre)] as const;
      }),
    ).then((pares) => vigente && setOpciones(Object.fromEntries(pares)));
    return () => {
      vigente = false;
    };
  }, [pedidas]);

  return opciones;
}
