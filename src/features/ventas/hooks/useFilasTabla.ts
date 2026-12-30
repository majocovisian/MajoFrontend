"use client";

import { useCallback, useEffect, useState } from "react";
import { mensajeError } from "@/features/bases/services/basesService";
import { getSocketVentas, offReconnect } from "@/lib/socket";
import { VENTAS_REGISTROS_POR_PAGINA } from "../constants/ventas.constants";
import { tablasService, type FilaTabla } from "../services/tablasService";

export function useFilasTabla(idTabla: number, hojaInicial: string, deVariasTablas = false) {
  const [consulta, setConsulta] = useState({ page: 1, limit: VENTAS_REGISTROS_POR_PAGINA[0], search: "", hoja: hojaInicial });
  const [busqueda, setBusqueda] = useState("");
  const [resultado, setResultado] = useState<{ filas: FilaTabla[]; total: number }>({ filas: [], total: 0 });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);
  const cambiar = useCallback(
    (cambios: Partial<typeof consulta>) => setConsulta((previa) => ({ ...previa, page: 1, ...cambios })),
    [],
  );
  const cambiarHoja = useCallback((hoja: string) => cambiar({ hoja }), [cambiar]);

  useEffect(() => {
    const temporizador = setTimeout(() => {
      const search = busqueda.trim();
      setConsulta((previa) => (previa.search === search ? previa : { ...previa, search, page: 1 }));
    }, 350);
    return () => clearTimeout(temporizador);
  }, [busqueda]);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    tablasService
      .filas(idTabla, { ...consulta, search: consulta.search || undefined, hoja: consulta.hoja || undefined })
      .then((res) => {
        if (!vigente) return;
        const ultima = Math.max(1, Math.ceil(res.total / consulta.limit));
        if (consulta.page > ultima) setConsulta((previa) => ({ ...previa, page: ultima }));
        setResultado(res);
        setError(null);
      })
      .catch((e) => vigente && setError(mensajeError(e, "No se pudieron cargar los registros.")))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [idTabla, consulta, version]);

  useEffect(() => {
    const alCambiar = (id: number) => (deVariasTablas || id === idTabla) && recargar();
    const socket = getSocketVentas(recargar);
    socket?.on("ventas:filas", alCambiar);
    return () => {
      socket?.off("ventas:filas", alCambiar);
      offReconnect("ventas", recargar);
    };
  }, [idTabla, deVariasTablas, recargar]);

  return { ...resultado, consulta, cambiar, cambiarHoja, busqueda, setBusqueda, cargando, error, recargar };
}
