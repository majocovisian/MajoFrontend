import { bannerPrincipalMock, categoriasNoticia, chistesMock, eliteDiaMock, noticiasCardsMock } from "@/mocks/noticia.mock";
import type { BannerPrincipal, Chiste, FeriadoPublico, Noticia } from "@/types/noticia.types";

const NAGER_DATE_API_URL = process.env.NEXT_PUBLIC_NAGER_DATE_API_URL ?? "https://date.nager.at";
const NAGER_DATE_COUNTRY = process.env.NEXT_PUBLIC_NAGER_DATE_COUNTRY ?? "ES";

export const noticiasService = {
  getBannerPrincipal: (): BannerPrincipal => {
    return bannerPrincipalMock;
  },

  getNoticias: (): Noticia[] => {
    return noticiasCardsMock
      .filter(n => n.activa)
      .sort((a, b) => a.posicion - b.posicion);
  },

  getChistes: (): Chiste[] => {
    return chistesMock;
  },

  getCategorias: () => categoriasNoticia,

  getEliteDia: () => eliteDiaMock,

  getFeriadosEspana: async (year: number): Promise<FeriadoPublico[]> => {
    const response = await fetch(`${NAGER_DATE_API_URL}/api/v3/PublicHolidays/${year}/${NAGER_DATE_COUNTRY}`);
    if (!response.ok) throw new Error("No se pudieron cargar los feriados de España.");
    return response.json() as Promise<FeriadoPublico[]>;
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
