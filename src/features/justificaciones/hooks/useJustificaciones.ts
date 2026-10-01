import { useCallback, useEffect, useMemo, useState } from "react";
import type {
  EstadoJustificacion,
  Justificacion,
  CrearJustificacionPayload,
} from "@/types/justificacion.types";
import { justificacionesService } from "../services/justificacionesService";
import { useJustificacionesSocket } from "src/features/justificaciones/hooks/useJustificacionesSocket";

const POR_ESTADO_VACIO: Record<EstadoJustificacion, Justificacion[]> = {
  pendiente: [],
  aprobado: [],
  rechazado: [],
};

const deduplicar = (lista: Justificacion[]): Justificacion[] =>
  Array.from(new Map(lista.map((j) => [String(j.id), j])).values());

export function useJustificaciones() {
  const [justificaciones, setJustificaciones] = useState<Justificacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJustificacion, setSelectedJustificacion] =
    useState<Justificacion | null>(null);
  const [isAprobarModalOpen, setIsAprobarModalOpen] = useState(false);
  const [isDesaprobarModalOpen, setIsDesaprobarModalOpen] = useState(false);
  const [isDocumentoModalOpen, setIsDocumentoModalOpen] = useState(false);

  const cargarDatos = useCallback(async (silencioso = false) => {
    try {
      if (!silencioso) setLoading(true);
      const data = await justificacionesService.getJustificaciones();
      setJustificaciones(deduplicar(data));
    } catch (err: any) {
      console.error("Error cargando justificaciones:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos(false);
  }, [cargarDatos]);

  useJustificacionesSocket(() => {
    cargarDatos(true);
  });

  const justificacionesUnicas = useMemo(
    () => deduplicar(justificaciones),
    [justificaciones],
  );

  const justificacionesPorEstado = useMemo(() => {
    return justificacionesUnicas.reduce<
      Record<EstadoJustificacion, Justificacion[]>
    >(
      (acc, justificacion) => {
        if (acc[justificacion.estado]) {
          acc[justificacion.estado].push(justificacion);
        }
        return acc;
      },
      { ...POR_ESTADO_VACIO, pendiente: [], aprobado: [], rechazado: [] },
    );
  }, [justificacionesUnicas]);

  const crear = async (
    payload: CrearJustificacionPayload,
  ): Promise<boolean> => {
    try {
      await justificacionesService.crearJustificacion(payload);
      return true;
    } catch (err) {
      console.error("Error creando justificacion", err);
      throw err;
    }
  };

  const approve = async (id: number | string, comentario: string) => {
    try {
      await justificacionesService.approveJustificacion(id, comentario);
      setIsAprobarModalOpen(false);
    } catch (err) {
      console.error("Error aprobando justificacion", err);
      throw err;
    }
  };

  const reject = async (id: number | string, motivo: string) => {
    try {
      await justificacionesService.rejectJustificacion(id, motivo);
      setIsDesaprobarModalOpen(false);
    } catch (err) {
      console.error("Error rechazando justificacion", err);
      throw err;
    }
  };

  const remove = async (id: number | string) => {
    try {
      await justificacionesService.deleteJustificacion(id);
      setJustificaciones((prev) =>
        prev.filter((j) => String(j.id) !== String(id)),
      );
    } catch (err) {
      console.error("Error eliminando justificacion", err);
      throw err;
    }
  };

  const openApprove =(j: Justificacion) => {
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
    justificaciones: justificacionesUnicas,
    justificacionesPorEstado,
    selectedJustificacion,
    loading,
    isAprobarModalOpen,
    setIsAprobarModalOpen,
    isDesaprobarModalOpen,
    setIsDesaprobarModalOpen,
    isDocumentoModalOpen,
    setIsDocumentoModalOpen,
    crear,
    approve,
    reject,
    remove,
    openApprove,
    openReject,
    openDocumento,
    recargar: cargarDatos,
  };
}
