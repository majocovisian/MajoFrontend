import FotoSorteo from "@/features/noticias/assets/foto_sorteo.jpg";
import FotoImagen from "@/features/noticias/assets/foto_imagen.jpg";
import FotoInseguridad from "@/features/noticias/assets/foto_inseguridad.jpg";
import { Noticia, Chiste, BannerPrincipal } from "@/types/noticia.types";

export const bannerPrincipalMock: BannerPrincipal = {
  title: "¡Gana la Smart TV de tus sueños!",
  description: "Este mes premiamos la excelencia de nuestros mejores talentos.",
  image: FotoSorteo.src,
  tag: "EVENTO EXCLUSIVO"
};

export const noticiasCardsMock: Noticia[] = [
  { 
    id: 1, 
    titulo: "Taller de Liderazgo 2024: Gestionando Equipos", 
    descripcion: "Programa formativo para colaboradores sobre técnicas de feedback asertivo.", 
    imageUrl: FotoImagen.src, 
    tag: "Crecimiento", 
    color: "#0052a1", 
    tipo: "card",
    activa: true,
    createdAt: new Date().toISOString()
  },
  { 
    id: 2, 
    titulo: "Protocolos de Seguridad: Lima Segura", 
    descripcion: "Refuerzo en protocolos de vigilancia para personal de salida nocturna.", 
    imageUrl: FotoInseguridad.src, 
    tag: "Alerta Prevención", 
    color: "#e11d48", 
    tipo: "card",
    activa: true,
    createdAt: new Date().toISOString()
  }
];

export const chistesMock: Chiste[] = [
  { id: 1, author: "Juan Beltrán", initials: "JB", ago: "Hace 1 hora", text: "¿Por qué los programadores prefieren el modo oscuro? Porque la luz atrae a los bichos (bugs). 🪳", likes: 45, dislikes: 2 },
  { id: 2, author: "Marta Sánchez", initials: "MS", ago: "Hace 4 horas", text: "— Jaimito, ¿cómo se dice en inglés 'El gato se cayó al agua'? — The cat splach!", likes: 32, dislikes: 1 }
];
