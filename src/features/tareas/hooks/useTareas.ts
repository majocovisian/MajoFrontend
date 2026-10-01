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

  const [selectedTarea, setSelectedTarea] = useState<Tarea | null>(null);
  const [editingTask, setEditingTask] = useState<Tarea | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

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

  const perteneceAlUsuario = useCallback(
    (tarea: Tarea): boolean => {
      if (!userId) return false;
      const uid = String(userId);
      if (role === "admin") return true;
      if (role === "supervisor") {
        return (
          String(tarea.idCreador) === uid ||
          String(tarea.idEmpleado) === uid ||
          String(tarea.asignadoA?.id) === uid ||
          String(tarea.asignadoPor?.id) === uid
        );
      }
      return (
        String(tarea.idEmpleado) === uid || String(tarea.asignadoA?.id) === uid
      );
    },
    [role, userId],
  );

  useTareasSocket(
    useCallback(
      ({ action, tarea }) => {
        if (action === "DELETE") {
          setTareas((prev) =>
            prev.filter((t) => String(t.id) !== String(tarea.id)),
          );
          return;
        }
        if (!perteneceAlUsuario(tarea)) return;
        upsertTarea(tarea);
      },
      [perteneceAlUsuario, upsertTarea],
    ),
  );

  const tareasVisibles = useMemo(() => tareas, [tareas]);

  const createTarea = async (input: NuevoCrearTareaInput) => {
    try {
      const nuevasTareas = await tareasService.crearTarea(input, userId);
      upsertTareas(nuevasTareas);
      setIsCreateModalOpen(false);
    } catch (err) {
      console.error("Error creando tarea:", err);
    }
  };

  const editTarea = async (id: string, input: NuevoCrearTareaInput) => {
    try {
      const actualizada = await tareasService.editarTarea(
        id,
        {
          titulo: input.titulo,
          descripcion: input.descripcion,
          categoria: input.categoria,
          prioridad: input.prioridad.toLowerCase(),
          fechaVencimiento: input.fechaVencimiento,
          entregableEsperado: input.entregableEsperado,
        },
        userId,
        role,
      );
      setTareas((prev) =>
        prev.map((t) => (String(t.id) === String(id) ? actualizada : t)),
      );
      setIsEditModalOpen(false);
      setEditingTask(null);
    } catch (err) {
      console.error("Error editando tarea:", err);
    }
  };

  const startTarea = async (tarea: Tarea) => {
    try {
      const actualizada = await tareasService.iniciarTarea(String(tarea.id));
      setTareas((prev) =>
        prev.map((t) => (String(t.id) === String(tarea.id) ? actualizada : t)),
      );
    } catch (err) {
      console.error("Error al iniciar tarea:", err);
    }
  };

  const submitTarea = async (
    tarea: Tarea,
    comentario: string,
    archivo: File | null,
  ) => {
    try {
      const actualizada = await tareasService.entregarTarea(
        String(tarea.id),
        comentario,
        archivo,
      );
      setTareas((prev) =>
        prev.map((t) => (String(t.id) === String(tarea.id) ? actualizada : t)),
      );
      setIsSubmitModalOpen(false);
      setSelectedTarea(null);
    } catch (err) {
      console.error("Error enviando entrega:", err);
    }
  };

  const approveTarea = async (tarea: Tarea, comentario: string) => {
    try {
      const actualizada = await tareasService.aprobarTarea(
        String(tarea.id),
        comentario,
      );
      setTareas((prev) =>
        prev.map((t) => (String(t.id) === String(tarea.id) ? actualizada : t)),
      );
      setIsReviewModalOpen(false);
      setSelectedTarea(null);
    } catch (err) {
      console.error("Error aprobando tarea:", err);
    }
  };

  const returnTarea = async (tarea: Tarea, comentario: string) => {
    try {
      const actualizada = await tareasService.devolverTarea(
        String(tarea.id),
        comentario,
      );
      setTareas((prev) =>
        prev.map((t) => (String(t.id) === String(tarea.id) ? actualizada : t)),
      );
      setIsReviewModalOpen(false);
      setSelectedTarea(null);
    } catch (err) {
      console.error("Error devolviendo tarea:", err);
    }
  };

  const cancelTarea = async (tarea: Tarea) => {
    try {
      const actualizada = await tareasService.cancelarTarea(String(tarea.id));
      setTareas((prev) =>
        prev.map((t) => (String(t.id) === String(tarea.id) ? actualizada : t)),
      );
    } catch (err) {
      console.error("Error cancelando tarea:", err);
    }
  };

  const rehabilitarTarea = async (tarea: Tarea) => {
    try {
      const actualizada = await tareasService.rehabilitarTarea(
        String(tarea.id),
      );
      setTareas((prev) =>
        prev.map((t) => (String(t.id) === String(tarea.id) ? actualizada : t)),
      );
    } catch (err) {
      console.error("Error rehabilitando tarea:", err);
    }
  };

  const deleteTarea = async (tareaId: string | number) => {
    try {
      await tareasService.eliminarTarea(String(tareaId), role);
      setTareas((prev) => prev.filter((t) => String(t.id) !== String(tareaId)));
      setIsDeleteModalOpen(false);
      setSelectedTarea(null);
    } catch (err) {
      console.error("Error eliminando tarea:", err);
    }
  };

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

  const openEdit = (tarea: Tarea) => {
    setEditingTask(tarea);
    setIsEditModalOpen(true);
  };

  return {
    tareas,
    tareasVisibles,
    personas,
    personaActual,
    loading,
    selectedTarea,
    editingTask,
    isCreateModalOpen,
    setIsCreateModalOpen,
    isEditModalOpen,
    setIsEditModalOpen,
    isSubmitModalOpen,
    setIsSubmitModalOpen,
    isReviewModalOpen,
    setIsReviewModalOpen,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    createTarea,
    editTarea,
    startTarea,
    submitTarea,
    approveTarea,
    returnTarea,
    cancelTarea,
    rehabilitarTarea,
    deleteTarea,
    openSubmit,
    openReview,
    openDelete,
    openEdit,
    refetch: cargarDatos,
  };
}