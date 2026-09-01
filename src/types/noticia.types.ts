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
  tag?: string;
  color?: string;
  tipo?: TipoNoticia;
  categoria?: CategoriaNoticia;
  importancia: ImportanciaNoticia;
  posicion: number;
  requisitos?: string[];
  activa?: boolean;
  autorId?: number;
  createdAt?: string;
  fechaVencimiento?: string | null;
  updatedAt?: string;
}

export type EstadoChiste = "Publicado" | "Pendiente" | "Rechazado";

export interface Chiste {
  id: number;
  author: string;
  initials: string;
  ago: string;
  text: string;
  likes: number;
  dislikes: number;
  rolAutor: "admin" | "supervisor" | "empleado";
  estado: EstadoChiste;
  motivoRevision?: string;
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
