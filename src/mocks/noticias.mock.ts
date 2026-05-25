import { Noticia } from "@/types/noticia.types";

export const noticiasMock: Noticia[] = [
  {
    id: 1,
    titulo: "Nuevos beneficios para empleados",
    descripcion: "Se han implementado nuevos beneficios en el área de salud dental y descuentos corporativos.",
    tipo: "card",
    activa: true,
    autorId: 1,
    createdAt: "2024-05-10"
  },
  {
    id: 2,
    titulo: "Actualización del sistema CRM",
    descripcion: "El sistema CRM estará en mantenimiento este sábado desde las 02:00 AM hasta las 06:00 AM.",
    tipo: "banner",
    activa: true,
    autorId: 2,
    createdAt: "2024-05-15"
  }
];
