"use client";

import { useCallback, useEffect, useState } from "react";
import type { Venta } from "@/types/venta.types";
import { VENTAS_FILTROS_INICIALES, type VentasFiltrosState } from "../constants/ventas.constants";
import { ventasService } from "../services/ventasService";

export function useVentas(registrosPorPagina: number, idAsesor?: number, dia?: string) {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(registrosPorPagina);
  const [busqueda, setBusqueda] = useState("");
  const [busquedaAplicada, setBusquedaAplicada] = useState("");
  const [filtros, setFiltros] = useState<VentasFiltrosState>(() => ({
    ...VENTAS_FILTROS_INICIALES,
    ...(idAsesor ? { agente: String(idAsesor) } : {}),
    ...(dia ? { fechaInicio: dia, fechaFin: dia } : {}),
  }));
  const [cargando, setCargando] = useState(true);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const temporizador = setTimeout(() => {
      setBusquedaAplicada(busqueda.trim());
      setPagina(1);
    }, 350);
    return () => clearTimeout(temporizador);
  }, [busqueda]);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError(null);
    ventasService
      .listar({ page: pagina, limit: porPagina, search: busquedaAplicada, filtros })
      .then((res) => {
        if (!vigente) return;
        setVentas(res.ventas);
        setTotal(res.total);
      })
      .catch(() => vigente && setError("No se pudieron cargar los registros."))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [pagina, porPagina, busquedaAplicada, filtros, version]);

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
  };
}
