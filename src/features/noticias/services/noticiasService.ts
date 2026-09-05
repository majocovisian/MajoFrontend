import { bannerPrincipalMock, categoriasNoticia, eliteDiaMock } from "@/mocks/noticia.mock";
import type { BannerPrincipal, Chiste, FeriadoPublico, Noticia } from "@/types/noticia.types";
import { getAvatarUrl } from "@/lib/media";

// Leemos la URL base del backend desde .env.local (http://localhost:3000/api)
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api";
const NAGER_DATE_API_URL = process.env.NEXT_PUBLIC_NAGER_DATE_API_URL ?? "https://date.nager.at";
const NAGER_DATE_COUNTRY = process.env.NEXT_PUBLIC_NAGER_DATE_COUNTRY ?? "ES";

// Función auxiliar para recuperar el Bearer Token desde localStorage
function getAuthHeaders(): HeadersInit {
  if (typeof window === "undefined") {
    return { "Content-Type": "application/json" };
  }

  let token: string | null = null;
  try {
    const authUserRaw = localStorage.getItem("authUser");
    if (authUserRaw) {
      const authUser = JSON.parse(authUserRaw);
      token = authUser.token || null;
    }
  } catch (error) {
    console.error("Error al leer el token de la sesión:", error);
  }

  if (!token) {
    token = localStorage.getItem("token") || localStorage.getItem("access_token");
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token.trim()}`;
  }

  return headers;
}

export const noticiasService = {
  getBannerPrincipal: (): BannerPrincipal => bannerPrincipalMock,

  // Obtiene los anuncios/noticias guardados en la BD
  getNoticias: async (): Promise<Noticia[]> => {
    const res = await fetch(`${API_URL}/noticias`, {
      headers: getAuthHeaders(),
    });

    if (!res.ok) {
      const errorBody = await res.text();
      console.error("Detalle del error en getNoticias:", res.status, errorBody);
      throw new Error(`Error al obtener noticias (${res.status})`);
    }

    return res.json();
  },

  getChistes: async (): Promise<Chiste[]> => {
    const res = await fetch(`${API_URL}/noticias/chistes`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error("Error al obtener chistes");
    return res.json();
  },

  getCategorias: () => categoriasNoticia,
  getEliteDia: () => eliteDiaMock,

  getFeriadosEspana: async (year: number): Promise<FeriadoPublico[]> => {
    const response = await fetch(`${NAGER_DATE_API_URL}/api/v3/PublicHolidays/${year}/${NAGER_DATE_COUNTRY}`);
    if (!response.ok) throw new Error("No se pudieron cargar los feriados.");
    return response.json();
  },

  // Guarda o edita un anuncio
  saveNoticia: async (noticia: Partial<Noticia>): Promise<Noticia> => {
    const isEdit = Boolean(noticia.id);
    const url = isEdit ? `${API_URL}/noticias/${noticia.id}` : `${API_URL}/noticias`;

    // Cambiamos "PATCH" por "PUT" para coincidir con el @Put(':id') de NestJS
    const method = isEdit ? "PUT" : "POST";

    const payload: Record<string, any> = {
      titulo: noticia.titulo,
      descripcion: noticia.descripcion,
      importancia: noticia.importancia ?? "Media",
      posicion: Number(noticia.posicion) || 1,
      imageUrl: noticia.imageUrl ?? "",
      fechaVencimiento: noticia.fechaVencimiento
        ? new Date(noticia.fechaVencimiento).toISOString()
        : null,
    };

    const res = await fetch(url, {
      method,
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || "Error al guardar el anuncio en la base de datos");
    }

    return res.json();
  },

  // Elimina un anuncio por ID
  deleteNoticia: async (id: number | string): Promise<void> => {
    const res = await fetch(`${API_URL}/noticias/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error("Error al eliminar el anuncio");
  },

  postChiste: async (text: string): Promise<Chiste> => {
    const res = await fetch(`${API_URL}/noticias/chistes`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error("Error al publicar chiste");
    return res.json();
  },

  cambiarEstadoChiste: async (id: number | string, estado: "aprobado" | "rechazado"): Promise<Chiste> => {
    const res = await fetch(`${API_URL}/noticias/chistes/${id}/estado`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ estado }),
    });
    if (!res.ok) throw new Error("Error al cambiar estado del chiste");
    return res.json();
  },

  reaccionarChiste: async (id: number | string, tipo: "likes" | "dislikes"): Promise<Chiste> => {
    const res = await fetch(`${API_URL}/noticias/chistes/${id}/reaccion`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ tipo }),
    });
    if (!res.ok) throw new Error("Error al registrar reacción");
    return res.json();
  },


  deleteChiste: async (id: number | string): Promise<void> => {
    const res = await fetch(`${API_URL}/noticias/chistes/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error("Error al eliminar el chiste");
  },

  deleteAllChistes: async (): Promise<void> => {
    const res = await fetch(`${API_URL}/noticias/chistes/todos/borrar`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error("Error al eliminar todos los chistes");
  },
};