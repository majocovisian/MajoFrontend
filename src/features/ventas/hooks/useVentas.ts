"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getSocketVentas, offReconnect } from "@/lib/socket";
import type { Venta } from "@/types/venta.types";
import { filtrosIniciales, type VentasFiltrosState } from "../constants/ventas.constants";
import { ventasService } from "../services/ventasService";
import { useCambiosVentas } from "./useCambiosVentas";

export function useVentas(registrosPorPagina: number, idAsesor?: number, dia?: string) {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(registrosPorPagina);
  const [busqueda, setBusqueda] = useState("");
  const [busquedaAplicada, setBusquedaAplicada] = useState("");
  const [filtros, setFiltros] = useState<VentasFiltrosState>(() => ({
    ...filtrosIniciales(),
    ...(idAsesor ? { agente: String(idAsesor) } : {}),
    ...(dia ? { fechaInicio: dia, fechaFin: dia } : {}),
  }));
  const [cargando, setCargando] = useState(true);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [enVivo, setEnVivo] = useState(false);
  const [conectado, setConectado] = useState(false);
  const [pausado, setPausado] = useState(false);
  const [novedades, setNovedades] = useState(false);
  const [pulso, setPulso] = useState(0);
  const [resaltadas, setResaltadas] = useState<ReadonlySet<number>>(new Set());
  const pausadoRef = useRef(false);
  const cargadas = useRef<{ consulta: object; ventas: Venta[] } | null>(null);

  useEffect(() => {
    const temporizador = setTimeout(() => {
      setBusquedaAplicada(busqueda.trim());
      setPagina(1);
    }, 350);
    return () => clearTimeout(temporizador);
  }, [busqueda]);

  const consulta = useMemo(
    () => ({
      page: pagina,
      limit: porPagina,
      search: busquedaAplicada,
      filtros: idAsesor ? { ...filtros, agente: String(idAsesor) } : filtros,
      porCambios: enVivo,
      conFormulario: dia === undefined,
      general: dia === undefined && idAsesor === undefined,
    }),
    [pagina, porPagina, busquedaAplicada, filtros, enVivo, dia, idAsesor],
  );

  useEffect(() => {
    let vigente = true;
    const previas = cargadas.current?.consulta === consulta ? cargadas.current.ventas : null;
    const refresco = consulta.porCambios && previas !== null;
    const ids = refresco && consulta.page > 1 ? previas.map((v) => v.id) : [];
    const enSitio = ids.length > 0;
    if (previas === null) {
      setCargando(true);
      setError(null);
      setResaltadas(new Set());
    }
    ventasService
      .listar(enSitio ? { ...consulta, page: 1, limit: ids.length, ids } : consulta)
      .then((res) => {
        if (!vigente) return;
        if (refresco && pausadoRef.current) {
          setNovedades(true);
          return;
        }
        const recibidas = enSitio
          ? ids.flatMap((id) => res.ventas.find((v) => v.id === id) ?? [])
          : res.ventas;
        if (refresco) {
          const antes = new Map(previas.map((v) => [v.id, v.actualizadoEn]));
          const ultima = Math.max(0, ...antes.values());
          const cambiadas = recibidas.filter((v) =>
            antes.has(v.id) ? antes.get(v.id) !== v.actualizadoEn : v.actualizadoEn > ultima,
          );
          if (cambiadas.length > 0) setResaltadas(new Set(cambiadas.map((v) => v.id)));
        }
        const ultimaPagina = Math.max(1, Math.ceil(res.total / consulta.limit));
        if (!enSitio && consulta.page > ultimaPagina) {
          setPagina(ultimaPagina);
          return;
        }
        cargadas.current = { consulta, ventas: recibidas };
        setVentas(recibidas);
        if (!enSitio) setTotal(res.total);
        setError(null);
      })
      .catch(() => vigente && previas === null && setError("No se pudieron cargar los registros."))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [consulta, version, pulso]);

  useEffect(() => {
    if (!enVivo) return;
    const avisar = () => setNovedades(true);
    const alConectar = () => setConectado(true);
    const alDesconectar = () => setConectado(false);
    const socket = getSocketVentas(avisar);
    if (!socket) return;
    setConectado(socket.connected);
    socket.on("ventas:cambio", avisar);
    socket.on("connect", alConectar);
    socket.on("disconnect", alDesconectar);
    return () => {
      socket.off("ventas:cambio", avisar);
      socket.off("connect", alConectar);
      socket.off("disconnect", alDesconectar);
      offReconnect("ventas", avisar);
    };
  }, [enVivo]);

  useEffect(() => {
    if (!enVivo || pausado || !novedades) return;
    const temporizador = setTimeout(() => {
      setNovedades(false);
      setPulso((p) => p + 1);
    }, 600);
    return () => clearTimeout(temporizador);
  }, [enVivo, pausado, novedades]);

  useCambiosVentas(
    useCallback(() => {
      if (!enVivo) setVersion((v) => v + 1);
    }, [enVivo]),
  );

  useEffect(() => {
    if (resaltadas.size === 0) return;
    const temporizador = setTimeout(() => setResaltadas(new Set()), 5000);
    return () => clearTimeout(temporizador);
  }, [resaltadas]);

  const cambiarEnVivo = useCallback((activo: boolean) => {
    setEnVivo(activo);
    setNovedades(false);
    setPagina(1);
  }, []);

  const pausar = useCallback((valor: boolean) => {
    pausadoRef.current = valor;
    setPausado(valor);
  }, []);

  const cambiarPorPagina = useCallback((valor: number) => {
    setPorPagina(valor);
    setPagina(1);
  }, []);

  const aplicarFiltros = useCallback((nuevos: VentasFiltrosState) => {
    setFiltros(nuevos);
    setPagina(1);
  }, []);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);

  const actualizarVenta = useCallback((id: number, cambios: Partial<Venta>) => {
    setVentas((previas) => previas.map((v) => (v.id === id ? { ...v, ...cambios } : v)));
  }, []);

  return {
    ventas,
    total,
    pagina,
    porPagina,
    busqueda,
    cargando,
    error,
    setPagina,
    setBusqueda,
    cambiarPorPagina,
    actualizarVenta,
    filtros,
    aplicarFiltros,
    recargar,
    enVivo,
    cambiarEnVivo,
    conectado,
    pausado,
    pausar,
    resaltadas,
  };
}
