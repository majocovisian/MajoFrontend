import type { LayoutNotification } from "@/types/notificacion.types";

export const notificacionesMock: LayoutNotification[] = [
  {
    id: 1,
    title: "Nueva comunicacion interna",
    description: "RRHH publico una actualizacion para todos los colaboradores.",
    kind: "noticia",
    priority: "alta",
    href: "/noticias",
    createdAt: "Hace 8 min",
    read: false,
  },
  {
    id: 2,
    title: "Reporte diario pendiente",
    description: "Quedan marcaciones por validar en el modulo de asistencia.",
    kind: "asistencia",
    priority: "media",
    href: "/asistencia",
    createdAt: "Hace 24 min",
    read: false,
  },
  {
    id: 3,
    title: "Tarea asignada",
    description: "Se registro una nueva tarea operativa para seguimiento.",
    kind: "tarea",
    priority: "baja",
    href: "/tareas",
    createdAt: "Hoy",
    read: true,
  },
];

