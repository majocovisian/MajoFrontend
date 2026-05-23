import { useState, useEffect, useCallback } from "react";
import { Justificacion } from "@/types/justificacion.types";
import { justificacionesService } from "../services/justificacionesService";

export function useJustificaciones() {
  const [justificaciones, setJustificaciones] = useState<Justificacion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedJustificacion, setSelectedJustificacion] = useState<Justificacion | null>(null);
  const [isAprobarModalOpen, setIsAprobarModalOpen] = useState(false);
  const [isDesaprobarModalOpen, setIsDesaprobarModalOpen] = useState(false);

  const fetchJustificaciones = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await justificacionesService.getJustificaciones();
      setJustificaciones(data as any[]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJustificaciones();
  }, [fetchJustificaciones]);

  const approve = async (id: number | string, comentario: string) => {
    const res = await justificacionesService.approveJustificacion(id, comentario);
    if (res.success) {
      setJustificaciones(prev => prev.map(j => j.id === id ? { ...j, estado: "Aprobado" } : j));
      setIsAprobarModalOpen(false);
    }
  };

  const reject = async (id: number | string, motivo: string) => {
    const res = await justificacionesService.rejectJustificacion(id, motivo);
    if (res.success) {
      setJustificaciones(prev => prev.map(j => j.id === id ? { ...j, estado: "Desaprobado" } : j));
      setIsDesaprobarModalOpen(false);
    }
  };

  const openApprove = (j: any) => {
    setSelectedJustificacion(j);
    setIsAprobarModalOpen(true);
  };

  const openReject = (j: any) => {
    setSelectedJustificacion(j);
    setIsDesaprobarModalOpen(true);
  };

  return {
    justificaciones,
    isLoading,
    selectedJustificacion,
    isAprobarModalOpen,
    setIsAprobarModalOpen,
    isDesaprobarModalOpen,
    setIsDesaprobarModalOpen,
    approve,
    reject,
    openApprove,
    openReject,
    refresh: fetchJustificaciones
  };
}
