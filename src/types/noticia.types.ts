export type TipoNoticia = "banner" | "card" | "chiste";

export interface Noticia {
  id: number;
  titulo: string;
  descripcion: string;
  imageUrl?: string;
  tag?: string;
  color?: string;
  tipo: TipoNoticia;
  activa: boolean;
  autorId?: number;
  createdAt: string;
}

export interface Chiste {
  id: number;
  author: string;
  initials: string;
  ago: string;
  text: string;
  likes: number;
  dislikes: number;
}

export interface BannerPrincipal {
  title: string;
  description: string;
  image: string;
  tag: string;
}
