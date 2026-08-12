import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import type {
  EstadoJustificacion,
  Justificacion,
  CrearJustificacionPayload,
} from "@/types/justificacion.types";
import { justificacionesService } from "../services/justificacionesService"; // Ajusta la ruta si es necesario

const POR_ESTADO_VACIO: Record<EstadoJustificacion, Justificacion[]> = {
  pendiente: [],
  aprobado: [],
  rechazado: [],
};

// Deduplica por id manteniendo el orden de llegada
const deduplicar = (lista: Justificacion[]): Justificacion[] =>
  Array.from(new Map(lista.map((j) => [String(j.id), j])).values());

export function useJustificaciones() {
  const [justificaciones, setJustificaciones] = useState<Justificacion[]>([]);
  const [loading, setLoading] = useState(true); // Empezamos en true para mostrar el loader inicial
  const [selectedJustificacion, setSelectedJustificacion] =
    useState<Justificacion | null>(null);

  const [isAprobarModalOpen, setIsAprobarModalOpen] = useState(false);
  const [isDesaprobarModalOpen, setIsDesaprobarModalOpen] = useState(false);
  const [isDocumentoModalOpen, setIsDocumentoModalOpen] = useState(false);

  // Refs para controlar el ciclo de vida y evitar race conditions sin usar AbortController
  const socketRef = useRef<Socket | null>(null);
  const activoRef = useRef(true);
  const seqRef = useRef(0);

  // Función central de carga, totalmente segura contra nulls
  const cargarDatos = useCallback(async () => {
    const miSecuencia = ++seqRef.current; // Tomamos un ticket único para esta petición

    try {
      const data = await justificacionesService.getJustificaciones();

      // Solo actualizamos el estado si seguimos montados Y si esta es la petición más reciente
      if (activoRef.current && miSecuencia === seqRef.current) {
        console.log("[DEBUG] Carga exitosa, aplicando datos:", data.length);
        setJustificaciones(deduplicar(data));
      }
    } catch (err: any) {
      console.error("[DEBUG] Error en cargarDatos:", err);
      // No limpiamos el array aquí para no borrar datos previos si falla una recarga
    } finally {
      // Solo quitamos el loading si somos la petición más reciente
      if (miSecuencia === seqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  // Efecto principal: Carga inicial + WebSockets
  useEffect(() => {
    activoRef.current = true;
    setLoading(true);

    // 1. Carga inicial REST
    cargarDatos();

    // 2. Configuración del Socket
    const socketUrl = `${process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000"}/justificaciones`;

    // Evitamos crear múltiples sockets si el efecto se ejecuta varias veces
    if (!socketRef.current) {
      socketRef.current = io(socketUrl, {
        transports: ["websocket"],
        withCredentials: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      });
    }
    const socket = socketRef.current;

    // DEBOUNCE: Agrupa eventos rápidos (ej: creada + actualizada al mismo tiempo) en una sola recarga
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const recargarConDebounce = () => {
      if (!activoRef.current) return;
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (activoRef.current) {
          console.log("[DEBUG] Evento WS recibido, recargando datos...");
          cargarDatos();
        }
      }, 300); // Espera 300ms antes de recargar
    };

    socket.on("justificacion:creada", recargarConDebounce);
    socket.on("justificacion:actualizada", recargarConDebounce);
    socket.on("justificacion:eliminada", recargarConDebounce);

    socket.on("connect_error", (err) =>
      console.warn("Socket justificaciones error:", err.message),
    );

    // Limpieza al desmontar el componente
    return () => {
      activoRef.current = false;
      seqRef.current++; // Invalida cualquier petición en vuelo

      if (debounceTimer) clearTimeout(debounceTimer);

      socket.off("justificacion:creada", recargarConDebounce);
      socket.off("justificacion:actualizada", recargarConDebounce);
      socket.off("justificacion:eliminada", recargarConDebounce);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [cargarDatos]);

  // Derivados con useMemo para rendimiento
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
      { ...POR_ESTADO_VACIO, pendiente: [], aprobado: [], rechazado: [] }, // Aseguramos arrays vacíos nuevos
    );
  }, [justificacionesUnicas]);

  // --- Acciones ---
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
    openApprove,
    openReject,
    openDocumento,
    recargar: cargarDatos,
  };
}
