export type TipoNoticia = "banner" | "card" | "chiste";
export type ImportanciaNoticia = "Alta" | "Media" | "Baja";
export type CategoriaNoticia =
  | "Alerta de prevención"
  | "Crecimiento"
  | "Evento exclusivo"
  | "Sorteo"
  | "Reconocimiento"
  | "Comunicado RRHH"
  | "Capacitación"
  | "Beneficios"
  | "Tecnología";

export interface Noticia {
  id: number;
  titulo: string;
  descripcion: string;
  imageUrl?: string;
  prioridad?: 'alta' | 'media' | 'baja';
  fechaVencimiento?: string | null;
  tag?: string;
  color?: string;
  tipo?: "banner" | "card" | "chiste";
  categoria: CategoriaNoticia;
  importancia: ImportanciaNoticia;
  posicion: number;
  activa: boolean;
  autorId?: number;
  requisitos?: string[];
  createdAt: string;
}

export type EstadoChiste = "aprobado" | "pendiente" | "rechazado" | "oculto";

export interface ChisteComentario {
  id: number | string;
  id_chiste: number | string;
  id_empleado: number | string;
  comentario: string;
  createdAt: string;
  author?: string;
  photo?: string | null;
}

export interface Chiste {
  id: number | string;
  author: string;
  initials?: string;
  photo?: string | null;
  ago?: string;
  text: string;
  likes?: number;
  dislikes?: number;
  totalComentarios?: number;
  cantComentarios?: number;
  miReaccion?: "like" | "dislike" | null;
  rolAutor?: string;
  estado?: EstadoChiste;
  motivoRevision?: string | null;
  createdAt?: string;
  oculto?: boolean;
}
export interface BannerPrincipal {
  title: string;
  description: string;
  image: string;
  tag: string;
  categoria: CategoriaNoticia;
  requisitos?: string[];
}

export interface EliteDia {
  pos: number;
  name: string;
  area: string;
  sales: number;
}

export interface FeriadoPublico {
  date: string;
  localName: string;
  name: string;
  global?: boolean;
}
