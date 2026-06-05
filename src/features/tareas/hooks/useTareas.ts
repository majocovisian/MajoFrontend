import * as React from "react";
import { tareaPersonasMock } from "@/mocks/tareas.mock";
import type { LayoutRole } from "@/features/layout/types/layout.types";
import type { CrearTareaInput, Tarea, TareaPersona } from "@/types/tarea.types";
import { tareasService } from "../services/tareasService";

// 1. Recibe el ID real del usuario para buscarlo en la base
function getPersonaForRole(
  role: LayoutRole,
  userId?: string | number,
): TareaPersona {
  if (userId) {
    const personaEncontrada = tareaPersonasMock.find(
      (p) => p.id === String(userId),
    );
    if (personaEncontrada) return personaEncontrada;
  }

  // Fallbacks de seguridad por si algo falla
  if (role === "admin")
    return (
      tareaPersonasMock.find((p) => p.rol === "admin") || tareaPersonasMock[0]
    );
  if (role === "supervisor")
    return (
      tareaPersonasMock.find((p) => p.rol === "supervisor") ||
      tareaPersonasMock[1]
    );
  return tareaPersonasMock.find((p) => p.id === "3") || tareaPersonasMock[2];
}

function canSeeTask(role: LayoutRole, persona: TareaPersona, tarea: Tarea) {
  if (role === "admin") return true;
  if (role === "supervisor") {
    return (
      tarea.supervisor.id === persona.id ||
      tarea.asignadoA.id === persona.id ||
      tarea.asignadoPor.id === persona.id
    );
  }
  return tarea.asignadoA.id === persona.id;
}

export function useTareas(role: LayoutRole, userId?: string | number) {
  // Pasamos el role y el userId a la función
  const personaActual = React.useMemo(
    () => getPersonaForRole(role, userId),
    [role, userId],
  );
  const [tareas, setTareas] = React.useState<Tarea[]>(() =>
    tareasService.getTareasSnapshot(),
  );
  const [personas] = React.useState<TareaPersona[]>(tareaPersonasMock);
  const [selectedTarea, setSelectedTarea] = React.useState<Tarea | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = React.useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = React.useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);

  const tareasVisibles = React.useMemo(
    () => tareas.filter((tarea) => canSeeTask(role, personaActual, tarea)),
    [personaActual, role, tareas],
  );

  const createTarea = React.useCallback(
    async (input: CrearTareaInput) => {
      // Recibimos las múltiples tareas creadas
      const nuevasTareas = await tareasService.createTarea(
        input,
        personaActual,
      );

      // Las agregamos todas al inicio de nuestra lista de tareas
      setTareas((prev) => [...nuevasTareas, ...prev]);
      setIsCreateModalOpen(false);
    },
    [personaActual],
  );

  const updateLocalTask = React.useCallback((updated: Tarea) => {
    setTareas((prev) =>
      prev.map((tarea) => (tarea.id === updated.id ? updated : tarea)),
    );
    setSelectedTarea(updated);
  }, []);

  const startTarea = React.useCallback(
    async (tarea: Tarea) => {
      const updated = await tareasService.updateTareaStatus(
        tarea,
        "En Progreso",
        personaActual,
        "La tarea fue iniciada.",
      );
      updateLocalTask({ ...updated, progreso: Math.max(updated.progreso, 35) });
    },
    [personaActual, updateLocalTask],
  );

  const submitTarea = React.useCallback(
    async (tarea: Tarea, comentario: string, evidenciaNombre: string) => {
      const updated = await tareasService.submitTarea(
        tarea,
        personaActual,
        comentario,
        evidenciaNombre,
      );
      updateLocalTask(updated);
      setIsSubmitModalOpen(false);
    },
    [personaActual, updateLocalTask],
  );

  const approveTarea = React.useCallback(
    async (tarea: Tarea, comentario: string) => {
      const updated = await tareasService.approveTarea(
        tarea,
        personaActual,
        comentario,
      );
      updateLocalTask(updated);
      setIsReviewModalOpen(false);
    },
    [personaActual, updateLocalTask],
  );

  const returnTarea = React.useCallback(
    async (tarea: Tarea, comentario: string) => {
      const updated = await tareasService.returnTarea(
        tarea,
        personaActual,
        comentario,
      );
      updateLocalTask(updated);
      setIsReviewModalOpen(false);
    },
    [personaActual, updateLocalTask],
  );

  const cancelTarea = React.useCallback(
    async (tarea: Tarea) => {
      const updated = await tareasService.updateTareaStatus(
        tarea,
        "Cancelada",
        personaActual,
        "Tarea cancelada desde administración.",
      );
      updateLocalTask(updated);
    },
    [personaActual, updateLocalTask],
  );

  // El delete parcheado con el ID
  const deleteTarea = React.useCallback(async (id: Tarea["id"]) => {
    await tareasService.deleteTarea(id);
    setTareas((prev) => prev.filter((tarea) => tarea.id !== id));
    setIsDeleteModalOpen(false);
  }, []);

  const openSubmit = React.useCallback((tarea: Tarea) => {
    setSelectedTarea(tarea);
    setIsSubmitModalOpen(true);
  }, []);

  const openReview = React.useCallback((tarea: Tarea) => {
    setSelectedTarea(tarea);
    setIsReviewModalOpen(true);
  }, []);

  const openDelete = React.useCallback((tarea: Tarea) => {
    setSelectedTarea(tarea);
    setIsDeleteModalOpen(true);
  }, []);

  return {
    tareas,
    tareasVisibles,
    personas,
    personaActual,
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
  };
}
