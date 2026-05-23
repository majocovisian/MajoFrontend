import { useState, useEffect, useCallback } from "react";
import { tareasService } from "../services/tareasService";
import { Tarea } from "@/types/tarea.types";

export function useTareas() {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTarea, setSelectedTarea] = useState<Tarea | null>(null);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const fetchTareas = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await tareasService.getTareas();
      setTareas(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTareas();
  }, [fetchTareas]);

  const onComplete = async (id: number | string, comentario: string) => {
    await tareasService.updateTareaStatus(id, "Completada", comentario);
    setTareas(prev => prev.map(t => t.id === id ? { ...t, estado: "Completada" } : t));
    setIsCompleteModalOpen(false);
  };

  const onDelete = async (id: number | string) => {
    await tareasService.deleteTarea(id);
    setTareas(prev => prev.filter(t => t.id !== id));
    setIsDeleteModalOpen(false);
  };

  const openComplete = (tarea: Tarea) => {
    setSelectedTarea(tarea);
    setIsCompleteModalOpen(true);
  };

  const openDelete = (tarea: Tarea) => {
    setSelectedTarea(tarea);
    setIsDeleteModalOpen(true);
  };

  return {
    tareas,
    isLoading,
    selectedTarea,
    isCompleteModalOpen,
    setIsCompleteModalOpen,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    onComplete,
    onDelete,
    openComplete,
    openDelete,
    refresh: fetchTareas
  };
}
