import { useState, useMemo, useCallback } from "react";
import { buildReceiptFileName, honorariosService } from "../services/honorariosService";
import type { ReciboHonorarios } from "@/types/honorario.types";

export function useHonorarios() {
  const [data, setData] = useState<ReciboHonorarios[]>(() => honorariosService.getRecibos());
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroMes, setFiltroMes] = useState("todos");
  const [filtroRol, setFiltroRol] = useState("todos");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [isLoading] = useState(false);

  const listaMeses = useMemo(() => {
    const meses = data.map(r => r.mes);
    return ["todos", ...Array.from(new Set(meses))];
  }, [data]);

  const listaRoles = useMemo(() => ["todos", ...Array.from(new Set(data.map((r) => r.rol)))], [data]);
  const listaEstados = useMemo(() => ["todos", ...Array.from(new Set(data.map((r) => r.estado)))], [data]);

  const datosFiltrados = useMemo(() => {
    return data.filter(recibo => {
      const query = searchTerm.trim().toLowerCase();
      const coincideBusqueda = !query || [
        recibo.empleado,
        recibo.empleadoId,
        recibo.rol,
        recibo.area,
        recibo.periodo,
        recibo.fileName ?? "",
      ].join(" ").toLowerCase().includes(query);
      const coincideMes = filtroMes === "todos" || recibo.mes === filtroMes;
      const coincideRol = filtroRol === "todos" || recibo.rol === filtroRol;
      const coincideEstado = filtroEstado === "todos" || recibo.estado === filtroEstado;
      return coincideBusqueda && coincideMes && coincideRol && coincideEstado;
    });
  }, [data, searchTerm, filtroMes, filtroRol, filtroEstado]);

  const kpis = useMemo(() => {
    const subidos = data.filter((r) => r.estado === "Subido" || r.estado === "Reemplazado").length;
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

  const handleUpload = async (id: number, file: File) => {
    try {
      const updates = await honorariosService.uploadRecibo(id, file);
      setData(prev => prev.map(r => {
        if (r.id !== id) return r;
        return {
          ...r,
          ...updates,
          estado: r.estado === "Subido" ? "Reemplazado" : updates.estado ?? "Subido",
          fileName: buildReceiptFileName(r),
        };
      }));
    } catch (error) {
      console.error(error);
    }
  };

  const removeRecibo = (id: number) => {
    setData(prev => prev.filter(r => r.id !== id));
    honorariosService.deleteRecibo(id);
  };

  const downloadAllUploaded = useCallback(() => {
    const uploaded = data.filter((recibo) => recibo.fileUrl);
    uploaded.forEach((recibo, index) => {
      window.setTimeout(() => {
        const link = document.createElement("a");
        link.href = recibo.fileUrl ?? "#";
        link.download = recibo.fileName || buildReceiptFileName(recibo);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }, index * 120);
    });
  }, [data]);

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
  };
}
