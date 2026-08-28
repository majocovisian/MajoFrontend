import { useState, useEffect, useMemo, useCallback } from "react";
import { honorariosService } from "../services/honorariosService";
import { useHonorariosSocket } from "./useHonorariosSocket";
import type { ReciboHonorarios } from "../services/honorariosService";

export function useHonorarios() {
  const [data, setData] = useState<ReciboHonorarios[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroMes, setFiltroMes] = useState("todos");
  const [filtroRol, setFiltroRol] = useState("todos");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [isLoading, setIsLoading] = useState(true);

  const ahora = new Date();
  const mesActual = ahora.getMonth() + 1;
  const anioActual = ahora.getFullYear();

  const loadData = useCallback(
    async (silencioso = false) => {
      try {
        if (!silencioso) setIsLoading(true);
        const recibos = await honorariosService.getLista(mesActual, anioActual);
        setData(recibos);
      } catch (error) {
        console.error("Error cargando honorarios:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [mesActual, anioActual],
  );

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  const listaMeses = useMemo(() => {
    const meses = data.map((r) => r.mes);
    return ["todos", ...Array.from(new Set(meses))];
  }, [data]);

  const listaRoles = useMemo(
    () => ["todos", ...Array.from(new Set(data.map((r) => r.rol)))],
    [data],
  );

  const listaEstados = useMemo(
    () => ["todos", ...Array.from(new Set(data.map((r) => r.estado)))],
    [data],
  );

  const datosFiltrados = useMemo(() => {
    return data.filter((recibo) => {
      const query = searchTerm.trim().toLowerCase();
      const coincideBusqueda =
        !query ||
        [recibo.empleado, recibo.rol, recibo.periodo, recibo.fileName ?? ""]
          .join(" ")
          .toLowerCase()
          .includes(query);
      const coincideMes = filtroMes === "todos" || recibo.mes === filtroMes;
      const coincideRol = filtroRol === "todos" || recibo.rol === filtroRol;
      const coincideEstado =
        filtroEstado === "todos" || recibo.estado === filtroEstado;
      return coincideBusqueda && coincideMes && coincideRol && coincideEstado;
    });
  }, [data, searchTerm, filtroMes, filtroRol, filtroEstado]);

  const kpis = useMemo(() => {
    const subidos = data.filter(
      (r) => r.estado === "Subido" || r.estado === "Reemplazado",
    ).length;
    const pendientes = data.filter((r) => r.estado === "No subido").length;
    const reemplazados = data.filter((r) => r.estado === "Reemplazado").length;
    return {
      total: data.length,
      subidos,
      pendientes,
      reemplazados,
      avance: Math.round((subidos / Math.max(data.length, 1)) * 100),
    };
  }, [data]);

  const handleUpload = useCallback(
    async (id: number, file: File) => {
      try {
        await honorariosService.subirRecibo([file], mesActual, anioActual, id);
        await loadData(true);
      } catch (error) {
        console.error("Error subiendo recibo:", error);
      }
    },
    [mesActual, anioActual, loadData],
  );

  const removeRecibo = useCallback(async (id: string) => {
    try {
      await honorariosService.eliminarRecibo(id);
      setData((prev) => prev.filter((r) => r.id !== id));
    } catch (error) {
      console.error("Error eliminando recibo:", error);
    }
  }, []);

  const downloadAllUploaded = useCallback(async () => {
    const uploaded = data.filter((r) => r.reciboId);
    if (uploaded.length === 0) {
      alert("No hay recibos subidos para descargar.");
      return;
    }
    try {
      await honorariosService.descargarZip([], mesActual, anioActual);
    } catch (error) {
      console.error("Error descargando ZIP:", error);
    }
  }, [data, mesActual, anioActual]);

  const downloadSelected = useCallback(
    async (ids: number[]) => {
      if (ids.length === 0) {
        alert("Selecciona al menos un empleado.");
        return;
      }
      try {
        await honorariosService.descargarZip(ids, mesActual, anioActual);
      } catch (error) {
        console.error("Error descargando ZIP:", error);
      }
    },
    [mesActual, anioActual],
  );

  useHonorariosSocket((action, payload) => {
    if (payload.mes !== mesActual || payload.anio !== anioActual) return;
    loadData(true);
  });

  return {
    recibos: datosFiltrados,
    allRecibos: data,
    kpis,
    listaMeses,
    listaRoles,
    listaEstados,
    searchTerm,
    setSearchTerm,
    filtroMes,
    setFiltroMes,
    filtroRol,
    setFiltroRol,
    filtroEstado,
    setFiltroEstado,
    isLoading,
    handleUpload,
    removeRecibo,
    downloadAllUploaded,
    downloadSelected,
    mesActual,
    anioActual,
  };
}
