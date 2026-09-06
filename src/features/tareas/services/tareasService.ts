import type { LayoutRole } from "@/features/layout/types/layout.types";
import type { Tarea, TareaPersona } from "@/types/tarea.types";
import type { NuevoCrearTareaInput } from "../components/TareaCreateModal";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";
const BASE_BACKEND = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api"
).replace(/\/api$/, "");

export const urlArchivo = (ruta?: string) =>
  ruta ? `${BASE_BACKEND}${ruta}` : undefined;

function getAuthToken(): string {
  if (typeof window === "undefined") return "";
  try {
    const raw = localStorage.getItem("authUser");
    if (!raw) return "";
    const parsed = JSON.parse(raw);
    return parsed?.token ?? "";
  } catch {
    return "";
  }
}

// Helper para peticiones HTTP
async function fetchAPI<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  const token = getAuthToken();
  const esFormData =
    typeof FormData !== "undefined" && options?.body instanceof FormData;

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(esFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });

  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem("authUser");
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.includes("/login")
      ) {
        window.location.href = "/login?sesion=expirada";
      }
      throw new Error("Sesión expirada");
    }
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || `Error en HTTP: ${res.status}`);
  }
  return res.json();
}

export const tareasService = {
  // Obtener todas las tareas visibles según rol y ID
  getTareas: async (
    role: LayoutRole,
    userId?: string | number,
  ): Promise<Tarea[]> => {
    return fetchAPI<Tarea[]>(`/tareas?role=${role}&userId=${userId ?? ""}`);
  },

  // Obtener usuarios/colaboradores asignables desde PostgreSQL
  getPersonas: async (
    role: LayoutRole,
    userId?: string | number,
  ): Promise<TareaPersona[]> => {
    return fetchAPI<TareaPersona[]>(
      `/tareas/personas?role=${role}&userId=${userId ?? ""}`,
    );
  },

  // Crear una o varias tareas (para múltiples asignados)
  crearTarea: async (
    input: NuevoCrearTareaInput,
    creadorId?: string | number,
  ): Promise<Tarea[]> => {
    return fetchAPI<Tarea[]>("/tareas", {
      method: "POST",
      body: JSON.stringify({ ...input, creadorId }),
    });
  },

  // ✅✅ NUEVO: Editar tarea (PUT /tareas/:id)
  editarTarea: async (
    tareaId: string | number,
    data: {
      titulo?: string;
      descripcion?: string;
      categoria?: string;
      prioridad?: string;
      fechaVencimiento?: string;
      entregableEsperado?: string;
    },
  ): Promise<Tarea> => {
    return fetchAPI<Tarea>(`/tareas/${tareaId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  // Iniciar tarea (pasa a "En Progreso")
  iniciarTarea: async (tareaId: string | number): Promise<Tarea> => {
    return fetchAPI<Tarea>(`/tareas/${tareaId}/iniciar`, {
      method: "PATCH",
    });
  },

  // Entregar tarea (pasa a "En Revisión")
  entregarTarea: async (
    tareaId: string | number,
    comentario: string,
    archivo: File | null,
  ): Promise<Tarea> => {
    const formData = new FormData();
    formData.append("comentario", comentario);
    if (archivo) formData.append("archivo", archivo);
    return fetchAPI<Tarea>(`/tareas/${tareaId}/entregar`, {
      method: "PATCH",
      body: formData,
    });
  },

  // Aprobar tarea (pasa a "Completada")
  aprobarTarea: async (
    tareaId: string | number,
    comentario: string,
  ): Promise<Tarea> => {
    return fetchAPI<Tarea>(`/tareas/${tareaId}/aprobar`, {
      method: "PATCH",
      body: JSON.stringify({ comentario }),
    });
  },

  // Devolver tarea con observaciones (pasa a "Devuelta")
  devolverTarea: async (
    tareaId: string | number,
    comentario: string,
  ): Promise<Tarea> => {
    return fetchAPI<Tarea>(`/tareas/${tareaId}/devolver`, {
      method: "PATCH",
      body: JSON.stringify({ comentario }),
    });
  },

  // Cancelar tarea
  cancelarTarea: async (tareaId: string | number): Promise<Tarea> => {
    return fetchAPI<Tarea>(`/tareas/${tareaId}/cancelar`, {
      method: "PATCH",
    });
  },

  // Eliminar tarea físicamente de la BD
  eliminarTarea: async (
    tareaId: string | number,
  ): Promise<{ success: boolean; id: string | number }> => {
    return fetchAPI<{ success: boolean; id: string | number }>(
      `/tareas/${tareaId}`,
      {
        method: "DELETE",
      },
    );
  },
};