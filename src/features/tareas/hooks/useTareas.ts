"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { LayoutRole } from "@/features/layout/types/layout.types";
import type { Tarea, TareaPersona } from "@/types/tarea.types";
import type { NuevoCrearTareaInput } from "../components/TareaCreateModal";
import { tareasService } from "../services/tareasService";
import { useTareasSocket } from "./useTareasSocket";

export function useTareas(role: LayoutRole, userId?: string | number) {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [personas, setPersonas] = useState<TareaPersona[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Modales
  const [selectedTarea, setSelectedTarea] = useState<Tarea | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Identificar usuario actual
  const personaActual = useMemo<TareaPersona>(() => {
    return (
      personas.find((p) => String(p.id) === String(userId)) || {
        id: String(userId || "0"),
        nombre: "Usuario Activo",
        email: "usuario@empresa.com",
        rol: role,
        departamento: "Operaciones",
      }
    );
  }, [personas, userId, role]);

  // Carga inicial desde PostgreSQL
  const cargarDatos = useCallback(async () => {
    try {
      setLoading(true);
      const [tareasData, personasData] = await Promise.all([
        tareasService.getTareas(role, userId),
        tareasService.getPersonas(role, userId),
      ]);
      setTareas(tareasData);
      setPersonas(personasData);
    } catch (error) {
      console.error("Error al cargar datos de tareas:", error);
    } finally {
      setLoading(false);
    }
  }, [role, userId]);

  const upsertTarea = useCallback((tarea: Tarea) => {
    setTareas((prev) => {
      const existe = prev.some((t) => String(t.id) === String(tarea.id));
      return existe
        ? prev.map((t) => (String(t.id) === String(tarea.id) ? tarea : t))
        : [tarea, ...prev];
    });
  }, []);

  const upsertTareas = useCallback((tareasNuevas: Tarea[]) => {
    setTareas((prev) => {
      const existentesIds = new Set(prev.map((t) => String(t.id)));
      const sinDuplicar = tareasNuevas.filter(
        (t) => !existentesIds.has(String(t.id)),
      );
      const actualizadas = prev.map((t) => {
        const actualizacion = tareasNuevas.find(
          (nueva) => String(nueva.id) === String(t.id),
        );
        return actualizacion || t;
      });
      return [...sinDuplicar, ...actualizadas];
    });
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // Escuchar eventos en Tiempo Real (Socket.io <- PG NOTIFY)
  useTareasSocket(
    useCallback(({ action, tarea }) => {
      if (action === "DELETE") {
        setTareas((prev) => prev.filter((t) => String(t.id) !== String(tarea.id)));
        return;
      }
      upsertTarea(tarea);
    }, [])
  );

  // Filtrado de tareas según rol
  const tareasVisibles = useMemo(() => tareas, [tareas]);

  // Handler Acciones con compatibilidad para string | number
  const createTarea = async (input: NuevoCrearTareaInput) => {
    try {
      const nuevasTareas = await tareasService.crearTarea(input, userId);
      upsertTareas(nuevasTareas);
      setIsCreateModalOpen(false);
    } catch (err) {
      console.error("Error creando tarea:", err);
    }
  };

  const startTarea = async (tarea: Tarea) => {
    try {
      const actualizada = await tareasService.iniciarTarea(String(tarea.id));
      setTareas((prev) => prev.map((t) => (String(t.id) === String(tarea.id) ? actualizada : t)));
    } catch (err) {
      console.error("Error al iniciar tarea:", err);
    }
  };

  const submitTarea = async (tarea: Tarea, comentario: string, archivo: File | null) => {
    try {
      const actualizada = await tareasService.entregarTarea(
        String(tarea.id),
        comentario,
        archivo,
      );
      setTareas((prev) => prev.map((t) => (String(t.id) === String(tarea.id) ? actualizada : t)));
      setIsSubmitModalOpen(false);
      setSelectedTarea(null);
    } catch (err) {
      console.error("Error enviando entrega:", err);
    }
  };

  const approveTarea = async (tarea: Tarea, comentario: string) => {
    try {
      const actualizada = await tareasService.aprobarTarea(String(tarea.id), comentario);
      setTareas((prev) => prev.map((t) => (String(t.id) === String(tarea.id) ? actualizada : t)));
      setIsReviewModalOpen(false);
      setSelectedTarea(null);
    } catch (err) {
      console.error("Error aprobando tarea:", err);
    }
  };

  const returnTarea = async (tarea: Tarea, comentario: string) => {
    try {
      const actualizada = await tareasService.devolverTarea(String(tarea.id), comentario);
      setTareas((prev) => prev.map((t) => (String(t.id) === String(tarea.id) ? actualizada : t)));
      setIsReviewModalOpen(false);
      setSelectedTarea(null);
    } catch (err) {
      console.error("Error devolviendo tarea:", err);
    }
  };

  const cancelTarea = async (tarea: Tarea) => {
    try {
      const actualizada = await tareasService.cancelarTarea(String(tarea.id));
      setTareas((prev) => prev.map((t) => (String(t.id) === String(tarea.id) ? actualizada : t)));
    } catch (err) {
      console.error("Error cancelando tarea:", err);
    }
  };

  // Se flexibiliza el tipo a string | number
  const deleteTarea = async (tareaId: string | number) => {
    try {
      await tareasService.eliminarTarea(String(tareaId));
      setTareas((prev) => prev.filter((t) => String(t.id) !== String(tareaId)));
      setIsDeleteModalOpen(false);
      setSelectedTarea(null);
    } catch (err) {
      console.error("Error eliminando tarea:", err);
    }
  };

  // Abrir Modales
  const openSubmit = (tarea: Tarea) => {
    setSelectedTarea(tarea);
    setIsSubmitModalOpen(true);
  };

  const openReview = (tarea: Tarea) => {
    setSelectedTarea(tarea);
    setIsReviewModalOpen(true);
  };

  const openDelete = (tarea: Tarea) => {
    setSelectedTarea(tarea);
    setIsDeleteModalOpen(true);
  };

  return {
    tareas,
    tareasVisibles,
    personas,
    personaActual,
    loading,
    selectedTarea,
    isCreateModalOpen,
    setIsCreateModalOpen,
    isSubmitModalOpen,
    setIsSubmitModalOpen,
    isReviewModalOpen,
    setIsReviewModalOpen,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    createTarea,
    startTarea,
    submitTarea,
    approveTarea,
    returnTarea,
    cancelTarea,
    deleteTarea,
    openSubmit,
    openReview,
    openDelete,
    refetch: cargarDatos,
  };
}