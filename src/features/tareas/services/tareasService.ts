import { tareaPersonasMock, tareasMock } from "@/mocks/tareas.mock";
import type {
  CrearTareaInput,
  EstadoTarea,
  Tarea,
  TareaActividad,
  TareaEvidencia,
  TareaPersona,
} from "@/types/tarea.types";

function wait(ms = 180) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function nowLabel() {
  return new Date().toLocaleString("sv-SE").replace("T", " ").slice(0, 16);
}

function makeActivity(
  autor: TareaPersona,
  tipo: TareaActividad["tipo"],
  mensaje: string
): TareaActividad {
  return {
    id: `act-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    autor: autor.nombre,
    rol: autor.rol,
    tipo,
    mensaje,
    fecha: nowLabel(),
  };
}

export const tareasService = {
  getTareasSnapshot: (): Tarea[] => tareasMock.map((tarea) => ({ ...tarea })),

  getPersonas: async (): Promise<TareaPersona[]> => {
    await wait();
    return tareaPersonasMock;
  },

  createTarea: async (input: CrearTareaInput, autor: TareaPersona): Promise<Tarea[]> => {
    await wait();

    // Creamos una tarea independiente por CADA persona seleccionada
    const nuevasTareas = input.asignadosIds.map((asignadoId, index): Tarea => {
      const asignadoA = tareaPersonasMock.find((persona) => persona.id === asignadoId);

      if (!asignadoA) {
        throw new Error(`No se encontró el asignado con ID ${asignadoId}.`);
      }

      return {
        id: `TAR-${Date.now().toString().slice(-4)}${index}`, // Genera IDs únicos
        titulo: input.titulo,
        descripcion: input.descripcion,
        categoria: input.categoria,
        prioridad: input.prioridad,
        estado: "Pendiente",
        progreso: 0,
        asignadoA,
        asignadoPor: autor,
        supervisor: autor, // El autor (supervisor/admin) es automáticamente el supervisor
        fechaCreacion: new Date().toISOString().slice(0, 10),
        fechaVencimiento: input.fechaVencimiento,
        etiquetas: ["asignación"], // Etiqueta por defecto
        entregableEsperado: "Cumplir con lo descrito en la tarea.", // Entregable por defecto
        evidencias: [],
        actividad: [
          makeActivity(
            autor,
            "creada",
            `Tarea creada y asignada a ${asignadoA.nombre}.`
          ),
        ],
      };
    });

    return nuevasTareas; 
  },

  updateTareaStatus: async (
    tarea: Tarea,
    nuevoEstado: EstadoTarea,
    autor: TareaPersona,
    mensaje: string
  ): Promise<Tarea> => {
    await wait();
    return {
      ...tarea,
      estado: nuevoEstado,
      progreso: nuevoEstado === "Completada" ? 100 : tarea.progreso,
      aprobadoEn: nuevoEstado === "Completada" ? nowLabel() : tarea.aprobadoEn,
      actividad: [
        makeActivity(autor, "comentario", mensaje),
        ...tarea.actividad,
      ],
    };
  },

  submitTarea: async (
    tarea: Tarea,
    autor: TareaPersona,
    comentario: string,
    evidenciaNombre: string
  ): Promise<Tarea> => {
    await wait();
    const evidencia: TareaEvidencia = {
      id: `ev-${Date.now()}`,
      nombre: evidenciaNombre || "Evidencia_Tarea.pdf",
      tipo: "application/pdf",
      peso: "480 KB",
      subidoEn: nowLabel(),
    };

    return {
      ...tarea,
      estado: "En Revisión",
      progreso: 92,
      entregadoEn: nowLabel(),
      comentarioEntrega: comentario,
      evidencias: [evidencia, ...tarea.evidencias],
      actividad: [
        makeActivity(autor, "enviada", comentario || "Entrega enviada para revisión."),
        ...tarea.actividad,
      ],
    };
  },

  returnTarea: async (
    tarea: Tarea,
    autor: TareaPersona,
    comentario: string
  ): Promise<Tarea> => {
    await wait();
    return {
      ...tarea,
      estado: "Devuelta",
      progreso: Math.min(tarea.progreso, 75),
      comentarioRevision: comentario,
      actividad: [
        makeActivity(autor, "devuelta", comentario),
        ...tarea.actividad,
      ],
    };
  },

  approveTarea: async (
    tarea: Tarea,
    autor: TareaPersona,
    comentario: string
  ): Promise<Tarea> => {
    await wait();
    return {
      ...tarea,
      estado: "Completada",
      progreso: 100,
      aprobadoEn: nowLabel(),
      comentarioRevision: comentario,
      actividad: [
        makeActivity(autor, "aprobada", comentario || "Entrega aprobada."),
        ...tarea.actividad,
      ],
    };
  },

  deleteTarea: async (id: Tarea["id"]): Promise<void> => {
    await wait();
    console.log(`🗑️ Tarea ${id} eliminada exitosamente en el servidor simulado.`);
  },
};
