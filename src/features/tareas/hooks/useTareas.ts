import * as React from "react";
import { tareaPersonasMock } from "@/mocks/tareas.mock";
import type { LayoutRole } from "@/features/layout/types/layout.types";
import type { CrearTareaInput, Tarea, TareaPersona } from "@/types/tarea.types";
import { tareasService } from "../services/tareasService";

function getPersonaForRole(role: LayoutRole): TareaPersona {
  if (role === "admin") return tareaPersonasMock[0];
  if (role === "supervisor") return tareaPersonasMock[1];
  return tareaPersonasMock[3];
}

function canSeeTask(role: LayoutRole, persona: TareaPersona, tarea: Tarea) {
  if (role === "admin") return true;
  if (role === "supervisor") {
    return tarea.supervisor.id === persona.id || tarea.asignadoA.id === persona.id || tarea.asignadoPor.id === persona.id;
  }

  return tarea.asignadoA.id === persona.id;
}

export function useTareas(role: LayoutRole) {
  const personaActual = React.useMemo(() => getPersonaForRole(role), [role]);
  const [tareas, setTareas] = React.useState<Tarea[]>(() => tareasService.getTareasSnapshot());
  const [personas] = React.useState<TareaPersona[]>(tareaPersonasMock);
  const [selectedTarea, setSelectedTarea] = React.useState<Tarea | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = React.useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = React.useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);

  const tareasVisibles = React.useMemo(
    () => tareas.filter((tarea) => canSeeTask(role, personaActual, tarea)),
    [personaActual, role, tareas]
  );

  const createTarea = React.useCallback(
    async (input: CrearTareaInput) => {
      const nuevaTarea = await tareasService.createTarea(input, personaActual);
      setTareas((prev) => [nuevaTarea, ...prev]);
      setIsCreateModalOpen(false);
    },
    [personaActual]
  );

  const updateLocalTask = React.useCallback((updated: Tarea) => {
    setTareas((prev) => prev.map((tarea) => (tarea.id === updated.id ? updated : tarea)));
    setSelectedTarea(updated);
  }, []);

  const startTarea = React.useCallback(
    async (tarea: Tarea) => {
      const updated = await tareasService.updateTareaStatus(
        tarea,
        "En Progreso",
        personaActual,
        "La tarea fue iniciada."
      );
      updateLocalTask({ ...updated, progreso: Math.max(updated.progreso, 35) });
    },
    [personaActual, updateLocalTask]
  );

  const submitTarea = React.useCallback(
    async (tarea: Tarea, comentario: string, evidenciaNombre: string) => {
      const updated = await tareasService.submitTarea(
        tarea,
        personaActual,
        comentario,
        evidenciaNombre
      );
      updateLocalTask(updated);
      setIsSubmitModalOpen(false);
    },
    [personaActual, updateLocalTask]
  );

  const approveTarea = React.useCallback(
    async (tarea: Tarea, comentario: string) => {
      const updated = await tareasService.approveTarea(tarea, personaActual, comentario);
      updateLocalTask(updated);
      setIsReviewModalOpen(false);
    },
    [personaActual, updateLocalTask]
  );

  const returnTarea = React.useCallback(
    async (tarea: Tarea, comentario: string) => {
      const updated = await tareasService.returnTarea(tarea, personaActual, comentario);
      updateLocalTask(updated);
      setIsReviewModalOpen(false);
    },
    [personaActual, updateLocalTask]
  );

  const cancelTarea = React.useCallback(
    async (tarea: Tarea) => {
      const updated = await tareasService.updateTareaStatus(
        tarea,
        "Cancelada",
        personaActual,
        "Tarea cancelada desde administración."
      );
      updateLocalTask(updated);
    },
    [personaActual, updateLocalTask]
  );

  const deleteTarea = React.useCallback(async (id: Tarea["id"]) => {
    await tareasService.deleteTarea();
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
