import { bannerPrincipalMock, noticiasCardsMock, chistesMock } from "@/mocks/noticia.mock";
import { Noticia, Chiste, BannerPrincipal } from "@/types/noticia.types";

export const noticiasService = {
  getBannerPrincipal: (): BannerPrincipal => {
    return bannerPrincipalMock;
  },

  getNoticias: (): Noticia[] => {
    return noticiasCardsMock.filter(n => n.activa);
  },

  getChistes: (): Chiste[] => {
    return chistesMock;
  },

  // Simulación de persistencia local para demo
  deleteNoticia: (id: number): void => {
    console.log(`Noticia ${id} eliminada (simulado)`);
  },

  saveNoticia: (noticia: Partial<Noticia>): void => {
    console.log(`Noticia guardada (simulado):`, noticia);
  },

  postChiste: (chiste: Partial<Chiste>): void => {
    console.log(`Chiste publicado (simulado):`, chiste);
  }
};
