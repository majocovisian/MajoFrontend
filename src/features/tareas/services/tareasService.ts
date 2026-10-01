import type { LayoutRole } from "@/features/layout/types/layout.types";
import type { Tarea, TareaPersona } from "@/types/tarea.types";
import type { NuevoCrearTareaInput } from "../components/TareaCreateModal";
import { API_BASE_URL, BACKEND_URL } from "@/lib/config"; // ✅ NUEVO: Importamos las URLs centralizadas

// ✅ ELIMINADAS las definiciones manuales hardcodeadas de API_URL y BASE_BACKEND

export const urlArchivo = (ruta?: string) =>
  ruta ? `${BACKEND_URL}${ruta}` : undefined; // ✅ Usamos BACKEND_URL importado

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

async function fetchAPI<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  const token = getAuthToken();
  const esFormData =
    typeof FormData !== "undefined" && options?.body instanceof FormData;

  // ✅ Usamos API_BASE_URL importado
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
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
  getTareas: async (
    role: LayoutRole,
    userId?: string | number,
  ): Promise<Tarea[]> => {
    return fetchAPI<Tarea[]>(`/tareas?role=${role}&userId=${userId ?? ""}`);
  },

  getPersonas: async (
    role: LayoutRole,
    userId?: string | number,
  ): Promise<TareaPersona[]> => {
    return fetchAPI<TareaPersona[]>(
      `/tareas/personas?role=${role}&userId=${userId ?? ""}`,
    );
  },

  crearTarea: async (
    input: NuevoCrearTareaInput,
    creadorId?: string | number,
  ): Promise<Tarea[]> => {
    return fetchAPI<Tarea[]>("/tareas", {
      method: "POST",
      body: JSON.stringify({ ...input, creadorId }),
    });
  },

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
    userId?: string | number,
    role?: LayoutRole,
  ): Promise<Tarea> => {
    return fetchAPI<Tarea>(
      `/tareas/${tareaId}?userId=${userId ?? ""}&role=${role ?? ""}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      },
    );
  },

  iniciarTarea: async (tareaId: string | number): Promise<Tarea> => {
    return fetchAPI<Tarea>(`/tareas/${tareaId}/iniciar`, {
      method: "PATCH",
    });
  },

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

  aprobarTarea: async (
    tareaId: string | number,
    comentario: string,
  ): Promise<Tarea> => {
    return fetchAPI<Tarea>(`/tareas/${tareaId}/aprobar`, {
      method: "PATCH",
      body: JSON.stringify({ comentario }),
    });
  },

  devolverTarea: async (
    tareaId: string | number,
    comentario: string,
  ): Promise<Tarea> => {
    return fetchAPI<Tarea>(`/tareas/${tareaId}/devolver`, {
      method: "PATCH",
      body: JSON.stringify({ comentario }),
    });
  },

  cancelarTarea: async (tareaId: string | number): Promise<Tarea> => {
    return fetchAPI<Tarea>(`/tareas/${tareaId}/cancelar`, {
      method: "PATCH",
    });
  },

  rehabilitarTarea: async (tareaId: string | number): Promise<Tarea> => {
    return fetchAPI<Tarea>(`/tareas/${tareaId}/rehabilitar`, {
      method: "PATCH",
    });
  },

  eliminarTarea: async (
    tareaId: string | number,
    role?: LayoutRole,
  ): Promise<{ success: boolean; id: string | number }> => {
    return fetchAPI<{ success: boolean; id: string | number }>(
      `/tareas/${tareaId}?role=${role ?? ""}`,
      {
        method: "DELETE",
      },
    );
  },
};