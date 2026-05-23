import { useState, useEffect, useMemo, useCallback } from "react";
import { honorariosService } from "../services/honorariosService";
import { ReciboHonorarios } from "@/types/honorario.types";

export function useHonorarios() {
  const [data, setData] = useState<ReciboHonorarios[]>([]);
  const [filtroEmpleado, setFiltroEmpleado] = useState("todos");
  const [filtroMes, setFiltroMes] = useState("todos");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const res = honorariosService.getRecibos();
    setData(res);
    setIsLoading(false);
  }, []);

  const listaEmpleados = useMemo(() => {
    const nombres = data.map(r => r.empleado);
    return ["todos", ...Array.from(new Set(nombres))];
  }, [data]);

  const listaMeses = useMemo(() => {
    const meses = data
      .filter(r => r.fecha !== "---")
      .map(r => {
        const partes = r.fecha.split('/');
        return `/${partes[1]}/${partes[2]}`; // Extrae /MM/YY
      });
    return ["todos", ...Array.from(new Set(meses))];
  }, [data]);

  const datosFiltrados = useMemo(() => {
    return data.filter(recibo => {
      const coincideNombre = filtroEmpleado === "todos" || recibo.empleado === filtroEmpleado;
      const coincideMes = filtroMes === "todos" || (recibo.fecha !== "---" && recibo.fecha.includes(filtroMes));
      return coincideNombre && coincideMes;
    });
  }, [data, filtroEmpleado, filtroMes]);

  const handleUpload = async (id: number, file: File) => {
    try {
      const updates = await honorariosService.uploadRecibo(id, file);
      setData(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
    } catch (error) {
      console.error(error);
    }
  };

  const removeRecibo = (id: number) => {
    setData(prev => prev.filter(r => r.id !== id));
    honorariosService.deleteRecibo(id);
  };

  return {
    recibos: datosFiltrados,
    listaEmpleados,
    listaMeses,
    filtroEmpleado,
    setFiltroEmpleado,
    filtroMes,
    setFiltroMes,
    isLoading,
    handleUpload,
    removeRecibo
  };
}
