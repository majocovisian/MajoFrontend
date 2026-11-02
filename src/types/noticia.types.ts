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

export type EstadoChiste = "aprobado" | "pendiente" | "rechazado";

export interface Chiste {
  id: number;
  author: string;
  initials: string;
  ago: string;
  text: string;
  likes?: number;
  dislikes?: number;
  rolAutor: "admin" | "supervisor" | "empleado";
  estado: EstadoChiste;
  motivoRevision?: string | null;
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

export interface Holiday {
  date: string;
  localName: string;
  name: string;
  countryCode: string;
  fixed: boolean;
  global: boolean;
  counties: string[] | null;
  launchYear: number | null;
  types: string[];
}
