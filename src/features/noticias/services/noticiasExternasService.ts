// src/features/noticias/services/noticiasExternasService.ts

export interface NoticiaExterna {
  title: string;
  description: string;
  url: string;
  image: string;
  publishedAt: string;
  source: {
    name: string;
  };
}

export const noticiasExternasService = {
  getNoticiasPorPais: async (pais: "es" | "pe"): Promise<NoticiaExterna[]> => {
    try {
      // Consume tu backend interno (que cachea las peticiones de GNews)
      const res = await fetch(`/api/noticias?pais=${pais}`);
      
      if (!res.ok) {
        console.warn(`[API Interna] Error status: ${res.status}`);
        return [];
      }

      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch (err) {
      console.error("[API Interna] Error al consultar noticias:", err);
      return [];
    }
  },
};