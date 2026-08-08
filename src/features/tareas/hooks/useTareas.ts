import * as React from "react";
import { tareaPersonasMock } from "@/mocks/tareas.mock";
import type { LayoutRole } from "@/features/layout/types/layout.types";
import type { CrearTareaInput, Tarea, TareaPersona } from "@/types/tarea.types";
import { tareasService } from "../services/tareasService";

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
      tarea.asignadoA?.id === persona.id ||
      tarea.asignadoPor?.id === persona.id
    );
  }
  return tarea.asignadoA?.id === persona.id;
}

export function useTareas(role: LayoutRole, userId?: string | number) {
  const personaActual = React.useMemo(
    () => getPersonaForRole(role, userId),
    [role, userId],
  );

  // 1. Inicializar con [] en lugar del call sincrónico que causaba el crash
  const [tareas, setTareas] = React.useState<Tarea[]>([]);
  const [personas] = React.useState<TareaPersona[]>(tareaPersonasMock);
  const [selectedTarea, setSelectedTarea] = React.useState<Tarea | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = React.useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = React.useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);

  // 2. Cargar tareas mediante Axios al montar o cambiar el usuario
  const fetchTareas = React.useCallback(async () => {
    if (!userId) return;
    try {
      const data = await tareasService.obtenerMisTareas(Number(userId));
      setTareas(data);
    } catch (error) {
      console.error("Error al obtener las tareas:", error);
    }
  }, [userId]);

  React.useEffect(() => {
    fetchTareas();
  }, [fetchTareas]);

  const tareasVisibles = React.useMemo(
    () => tareas.filter((tarea) => canSeeTask(role, personaActual, tarea)),
    [personaActual, role, tareas],
  );

  const updateLocalTask = React.useCallback((updated: Tarea) => {
    setTareas((prev) =>
      prev.map((tarea) => (tarea.id === updated.id ? updated : tarea)),
    );
    setSelectedTarea(updated);
  }, []);

  // 3. Adaptación de métodos a la API real
  const createTarea = React.useCallback(
    async (input: CrearTareaInput) => {
      try {
        await tareasService.crearTarea({
          id_creador: Number(personaActual.id),
          titulo: input.titulo,
          descripcion: input.descripcion,
          id_empleados: input.asignadosIds ? input.asignadosIds.map(Number) : [],
          prioridad: input.prioridad,
          fecha_vencimiento: input.fechaVencimiento,
        });
        setIsCreateModalOpen(false);
        await fetchTareas();
      } catch (error) {
        console.error("Error al crear tarea:", error);
      }
    },
    [personaActual.id, fetchTareas],
  );

  const startTarea = React.useCallback(
    async (tarea: Tarea) => {
      try {
        const updated = await tareasService.actualizarTarea(
          Number(tarea.id),
          Number(personaActual.id),
          35,
          "En Progreso",
        );
        updateLocalTask(updated || { ...tarea, estado: "En Progreso", progreso: 35 });
      } catch (error) {
        console.error("Error al iniciar tarea:", error);
      }
    },
    [personaActual.id, updateLocalTask],
  );

  const submitTarea = React.useCallback(
    async (tarea: Tarea, comentario: string, evidenciaNombre: string) => {
      try {
        const updated = await tareasService.actualizarTarea(
          Number(tarea.id),
          Number(personaActual.id),
          90,
          "En Revisión",
        );
        updateLocalTask(updated || { ...tarea, estado: "En Revisión", progreso: 90 });
        setIsSubmitModalOpen(false);
      } catch (error) {
        console.error("Error al enviar a revisión:", error);
      }
    },
    [personaActual.id, updateLocalTask],
  );

  const approveTarea = React.useCallback(
    async (tarea: Tarea, comentario: string) => {
      try {
        const updated = await tareasService.actualizarTarea(
          Number(tarea.id),
          Number(personaActual.id),
          100,
          "Completada",
        );
        updateLocalTask(updated || { ...tarea, estado: "Completada", progreso: 100 });
        setIsReviewModalOpen(false);
      } catch (error) {
        console.error("Error al aprobar tarea:", error);
      }
    },
    [personaActual.id, updateLocalTask],
  );

  const returnTarea = React.useCallback(
    async (tarea: Tarea, comentario: string) => {
      try {
        const updated = await tareasService.actualizarTarea(
          Number(tarea.id),
          Number(personaActual.id),
          50,
          "Devuelta",
        );
        updateLocalTask(updated || { ...tarea, estado: "Devuelta", progreso: 50 });
        setIsReviewModalOpen(false);
      } catch (error) {
        console.error("Error al devolver tarea:", error);
      }
    },
    [personaActual.id, updateLocalTask],
  );

  const cancelTarea = React.useCallback(
    async (tarea: Tarea) => {
      try {
        const updated = await tareasService.actualizarTarea(
          Number(tarea.id),
          Number(personaActual.id),
          0,
          "Cancelada",
        );
        updateLocalTask(updated || { ...tarea, estado: "Cancelada", progreso: 0 });
      } catch (error) {
        console.error("Error al cancelar tarea:", error);
      }
    },
    [personaActual.id, updateLocalTask],
  );

  const deleteTarea = React.useCallback(
    async (id: Tarea["id"]) => {
      try {
        await tareasService.eliminarTarea(Number(id));
        setTareas((prev) => prev.filter((tarea) => tarea.id !== id));
        setIsDeleteModalOpen(false);
      } catch (error) {
        console.error("Error al eliminar tarea:", error);
      }
    },
    [],
  );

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