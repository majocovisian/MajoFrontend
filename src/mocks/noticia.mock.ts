import FotoSorteo from "@/features/noticias/assets/foto_sorteo.jpg";
import FotoImagen from "@/features/noticias/assets/foto_imagen.jpg";
import FotoInseguridad from "@/features/noticias/assets/foto_inseguridad.jpg";
import { BannerPrincipal, Chiste, EliteDia, Noticia } from "@/types/noticia.types";

export const categoriasNoticia = [
  { value: "Alerta de prevención", color: "#e11d48" },
  { value: "Crecimiento", color: "#0052a1" },
  { value: "Evento exclusivo", color: "#7c3aed" },
  { value: "Sorteo", color: "#f59e0b" },
  { value: "Reconocimiento", color: "#059669" },
  { value: "Comunicado RRHH", color: "#0f766e" },
  { value: "Capacitación", color: "#2563eb" },
  { value: "Beneficios", color: "#db2777" },
  { value: "Tecnología", color: "#334155" },
] as const;

export const bannerPrincipalMock: BannerPrincipal = {
  title: "¡Gana la Smart TV de tus sueños!",
  description: "Este mes premiamos la excelencia de nuestros mejores talentos.",
  image: FotoSorteo.src,
  tag: "SORTEO",
  categoria: "Sorteo",
  requisitos: [
    "Estar activo durante todo el periodo de campaña.",
    "No tener faltas injustificadas en el mes.",
    "Entrar al Top 20 de ventas acumuladas.",
    "Mantener calidad mínima de 90% en auditorías.",
  ],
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
    categoria: "Crecimiento",
    importancia: "Media",
    posicion: 2,
    requisitos: ["Inscripción con supervisor directo.", "Disponibilidad para el bloque de capacitación."],
    activa: true,
    createdAt: new Date().toISOString()
  },
  { 
    id: 2, 
    titulo: "Protocolos de seguridad: Madrid segura", 
    descripcion: "Refuerzo en protocolos de acompañamiento para personal de salida nocturna.", 
    imageUrl: FotoInseguridad.src, 
    tag: "Alerta Prevención", 
    color: "#e11d48", 
    tipo: "card",
    categoria: "Alerta de prevención",
    importancia: "Alta",
    posicion: 1,
    requisitos: ["Aplicar protocolo de salida segura.", "Reportar incidencias al supervisor de turno."],
    activa: true,
    createdAt: new Date().toISOString()
  }
];

export const chistesMock: Chiste[] = [
  { id: 1, author: "Juan Beltrán", initials: "JB", ago: "Hace 1 hora", text: "¿Por qué los programadores prefieren el modo oscuro? Porque la luz atrae bugs.", likes: 45, dislikes: 2, rolAutor: "empleado", estado: "Publicado" },
  { id: 2, author: "Marta Sánchez", initials: "MS", ago: "Hace 4 horas", text: "Mi CRM y yo tenemos algo en común: ambos necesitamos café para arrancar.", likes: 32, dislikes: 1, rolAutor: "supervisor", estado: "Publicado" },
  { id: 3, author: "Luis Sosa", initials: "LS", ago: "Pendiente", text: "Cuando ventas dice 'última llamada', el Excel abre otra pestaña solo.", likes: 0, dislikes: 0, rolAutor: "supervisor", estado: "Pendiente", motivoRevision: "Pendiente de revisión editorial." }
];

export const eliteDiaMock: EliteDia[] = [
  { pos: 1, name: "Elena Rodríguez", area: "Vodafone", sales: 42 },
  { pos: 2, name: "Marcos Silva", area: "Slamin", sales: 40 },
  { pos: 3, name: "Ana Belén", area: "Común", sales: 38 },
  { pos: 4, name: "Carlos Ruiz", area: "Ventas", sales: 35 },
  { pos: 5, name: "Carmen Barrera", area: "Fidelización", sales: 33 },
];
