import { useMemo, useState } from "react";
import type { EstadoJustificacion, Justificacion } from "@/types/justificacion.types";
import { justificacionesService } from "../services/justificacionesService";

export function useJustificaciones() {
  const [justificaciones, setJustificaciones] = useState<Justificacion[]>(() =>
    justificacionesService.getJustificacionesSnapshot()
  );
  const [selectedJustificacion, setSelectedJustificacion] = useState<Justificacion | null>(null);
  const [isAprobarModalOpen, setIsAprobarModalOpen] = useState(false);
  const [isDesaprobarModalOpen, setIsDesaprobarModalOpen] = useState(false);
  const [isDocumentoModalOpen, setIsDocumentoModalOpen] = useState(false);

  const justificacionesPorEstado = useMemo(
    () =>
      justificaciones.reduce<Record<EstadoJustificacion, Justificacion[]>>(
        (acc, justificacion) => {
          acc[justificacion.estado].push(justificacion);
          return acc;
        },
        { Pendiente: [], Aprobado: [], Desaprobado: [] }
      ),
    [justificaciones]
  );

  const approve = async (id: number | string, comentario: string) => {
    const res = await justificacionesService.approveJustificacion(id, comentario);
    if (res.success) {
      setJustificaciones(prev => prev.map(j => j.id === id ? { ...j, estado: "Aprobado", comentarioAdmin: comentario } : j));
      setIsAprobarModalOpen(false);
    }
  };

  const reject = async (id: number | string, motivo: string) => {
    const res = await justificacionesService.rejectJustificacion(id, motivo);
    if (res.success) {
      setJustificaciones(prev => prev.map(j => j.id === id ? { ...j, estado: "Desaprobado", comentarioAdmin: motivo } : j));
      setIsDesaprobarModalOpen(false);
    }
  };

  const openApprove = (j: Justificacion) => {
    setSelectedJustificacion(j);
    setIsAprobarModalOpen(true);
  };

  const openReject = (j: Justificacion) => {
    setSelectedJustificacion(j);
    setIsDesaprobarModalOpen(true);
  };

  const openDocumento = (j: Justificacion) => {
    setSelectedJustificacion(j);
    setIsDocumentoModalOpen(true);
  };

  return {
    justificaciones,
    justificacionesPorEstado,
    selectedJustificacion,
    isAprobarModalOpen,
    setIsAprobarModalOpen,
    isDesaprobarModalOpen,
    setIsDesaprobarModalOpen,
    isDocumentoModalOpen,
    setIsDocumentoModalOpen,
    approve,
    reject,
    openApprove,
    openReject,
    openDocumento,
  };
}
