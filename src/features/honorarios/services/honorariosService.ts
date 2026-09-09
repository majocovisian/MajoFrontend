const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.majocovisian.es/api";

const MESES_NOMBRES = [
  "ENERO",
  "FEBRERO",
  "MARZO",
  "ABRIL",
  "MAYO",
  "JUNIO",
  "JULIO",
  "AGOSTO",
  "SEPTIEMBRE",
  "OCTUBRE",
  "NOVIEMBRE",
  "DICIEMBRE",
];

export interface ReciboHonorarios {
  id: string;
  empleadoId: number;
  empleado: string;
  rol: string;
  area?: string;
  estado: "Subido" | "No subido" | "Reemplazado";
  mes: string;
  periodo: string;
  fileName: string | null;
  fileUrl: string | null;
  fileSize: string | null;
  fecha: string;
  hora?: string;
  reciboId: string | null;
  fotoPerfil?: string | null;
  subidoPor?: string | null;
}

export interface MiEstadoHonorarios {
  mesActual: number;
  anioActual: number;
  mesNombre: string;
  puedeSubir: boolean;
  yaEnvio: boolean;
  recibo: {
    id: string;
    estado: string;
    nombreArchivo: string | null;
    fecha: string;
  } | null;
}

export interface MiReciboHistorial {
  id: string;
  mes: number;
  anio: number;
  mesNombre: string;
  periodo: string;
  estado: string;
  nombreArchivo: string | null;
  fecha: string;
}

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

export const honorariosService = {
  getLista: async (
    mes?: number,
    anio?: number,
  ): Promise<ReciboHonorarios[]> => {
    const params = new URLSearchParams();
    if (mes) params.append("mes", mes.toString());
    if (anio) params.append("anio", anio.toString());
    const query = params.toString() ? `?${params.toString()}` : "";
    return fetchAPI<ReciboHonorarios[]>(`/honorarios/lista${query}`);
  },

  getReciboById: async (id: number | string): Promise<ReciboHonorarios | null> => {
    const recibos = await honorariosService.getLista();
    if (!recibos?.length) return null;

    return (
      recibos.find(
        (recibo) =>
          String(recibo.id) === String(id) || String(recibo.reciboId ?? "") === String(id),
      ) ?? null
    );
  },

  getMiEstado: async (): Promise<MiEstadoHonorarios> => {
    return fetchAPI<MiEstadoHonorarios>("/honorarios/mi-estado");
  },

  getMisRecibos: async (): Promise<MiReciboHistorial[]> => {
    return fetchAPI<MiReciboHistorial[]>("/honorarios/mis-recibos");
  },

  subirRecibo: async (
    archivos: File[],
    mes: number,
    anio: number,
    empleadoId?: number,
  ) => {
    const formData = new FormData();
    archivos.forEach((file) => formData.append("archivos", file));
    formData.append("mes", mes.toString());
    formData.append("anio", anio.toString());
    if (empleadoId) {
      formData.append("empleadoId", empleadoId.toString());
    }
    return fetchAPI<any>("/honorarios/subir", {
      method: "POST",
      body: formData,
    });
  },

  descargarRecibo: async (id: string, fileName?: string) => {
    const token = getAuthToken();
    const response = await fetch(`${API_URL}/honorarios/descargar/${id}`, {
      credentials: "include",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new Error(error?.message || "Error descargando");
    }
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = fileName || "recibo.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  },

  verRecibo: async (id: string) => {
    const token = getAuthToken();
    const response = await fetch(`${API_URL}/honorarios/ver/${id}`, {
      credentials: "include",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!response.ok) throw new Error("No se pudo abrir el recibo");
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    window.open(url, "_blank");
  },

  descargarZip: async (ids?: number[], mes?: number, anio?: number) => {
    const token = getAuthToken();
    const now = new Date();
    const mesVal = mes || now.getMonth() + 1;
    const anioVal = anio || now.getFullYear();
    const mesNombre = MESES_NOMBRES[mesVal - 1];
    const zipName = `HONORARIOS_${mesNombre}_${anioVal}.zip`;

    const response = await fetch(`${API_URL}/honorarios/descargar-zip`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ ids: ids || [], mes: mesVal, anio: anioVal }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new Error(error?.message || "Error descargando ZIP");
    }
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = zipName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  },

  eliminarRecibo: async (id: string) => {
    return fetchAPI<any>(`/honorarios/${id}`, {
      method: "DELETE",
    });
  },
};
