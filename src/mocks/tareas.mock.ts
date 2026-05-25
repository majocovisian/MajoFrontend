import { Tarea } from "@/types/tarea.types";

export const tareasMock: Tarea[] = [
  {
    id: 1,
    titulo: "Revisar facturación semanal",
    descripcion: "Revisar los comprobantes vencidos de la semana",
    asignadoA: "Ana Martínez",
    asignadoPor: "Keneth David",
    estado: "Pendiente",
    fechaVencimiento: "2024-05-25",
    prioridad: "Alta",
    fechaCreacion: "2024-05-15"
  },
  {
    id: 2,
    titulo: "Actualizar diseño de landings",
    descripcion: "Implementar nuevos banners del mes actual",
    asignadoA: "Roberto Pérez",
    asignadoPor: "Keneth David",
    estado: "En Progreso",
    fechaVencimiento: "2024-05-30",
    prioridad: "Media",
    fechaCreacion: "2024-05-10"
  }
];
