import { tareasMock } from "@/mocks/tareas.mock";
import { Tarea } from "@/types/tarea.types";

export const tareasService = {
  getTareas: async (): Promise<Tarea[]> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(tareasMock), 500);
    });
  },

  updateTareaStatus: async (id: number | string, nuevoEstado: Tarea['estado'], comentario?: string): Promise<void> => {
    console.log(`Tarea ${id} actualizada a ${nuevoEstado}. Comentario: ${comentario}`);
  },

  deleteTarea: async (id: number | string): Promise<void> => {
    console.log(`Tarea ${id} eliminada`);
  }
};
