import { API_BASE_URL } from "@/lib/config"; // ✅ NUEVO: Importamos la URL centralizada

const formatearRango = (inicio: string, fin: string): string => {
  const fmt = (iso: string) => {
    const [y, m, d] = iso.slice(0, 10).split("-");
    return `${d}/${m}/${y}`;
  };
  return inicio.slice(0, 10) === fin.slice(0, 10)
    ? fmt(inicio)
    : `${fmt(inicio)} - ${fmt(fin)}`;
};

const adaptarJustificacion = (raw: any): any => {
  const detalleEmpleado =
    raw.usuario_justificacion_id_empleadoTousuario?.usuario_detalle;
  const nombreEmpleado = detalleEmpleado
    ? `${detalleEmpleado.nombres} ${detalleEmpleado.apellidos}`.trim()
    : `Empleado ${raw.id_empleado}`;

  const detalleSupervisor =
    raw.usuario_justificacion_id_supervisorTousuario?.usuario_detalle;
  const nombreSupervisor = detalleSupervisor
    ? `${detalleSupervisor.nombres} ${detalleSupervisor.apellidos}`.trim()
    : "";

  return {
    id: raw.id,
    empleado: nombreEmpleado,
    codigo: `J-${raw.id}`,
    tipo: raw.tipo_justificacion,
    estado: raw.estado,
    solicitanteRol: "supervisor",
    supervisor: nombreSupervisor,
    fechaInicio: raw.fecha_inicio.slice(0, 10),
    fechaFin: raw.fecha_fin.slice(0, 10),
    fechas: formatearRango(raw.fecha_inicio, raw.fecha_fin),
    casoDetalle: raw.motivo,
    documento: {
      originalName: raw.archivo_nombre ?? "Sin documento",
      url: raw.archivo_ruta,
      tieneArchivo: !!raw.archivo_ruta,
    },
    comentarioAdmin: raw.comentario_admin ?? undefined,
    creadoEn: raw.creado_en,
    actualizadoEn: raw.actualizado_en,
    raw,
  };
};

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

export const justificacionesService = {
  crearJustificacion: async (payload: any): Promise<any> => {
    const formData = new FormData();
    formData.append("id_empleado", payload.id_empleado);
    formData.append("tipo_justificacion", payload.tipo_justificacion);
    formData.append("fecha_inicio", payload.fecha_inicio);
    formData.append("fecha_fin", payload.fecha_fin);
    formData.append("motivo", payload.motivo);
    if (payload.archivo) formData.append("archivo", payload.archivo);
    const raw = await fetchAPI<any>("/justificaciones", {
      method: "POST",
      body: formData,
    });
    return adaptarJustificacion(raw);
  },
  getJustificaciones: async (filtros?: {
    estado?: string;
    id_empleado?: string;
  }) => {
    const params = new URLSearchParams();
    if (filtros?.estado) params.append("estado", filtros.estado);
    if (filtros?.id_empleado) params.append("id_empleado", filtros.id_empleado);
    const query = params.toString() ? `?${params.toString()}` : "";
    const raw = await fetchAPI<any[]>(`/justificaciones${query}`);
    return Array.isArray(raw) ? raw.map(adaptarJustificacion) : [];
  },
  getJustificacion: async (id: number | string): Promise<any> => {
    const raw = await fetchAPI<any>(`/justificaciones/${id}`);
    return adaptarJustificacion(raw);
  },
  approveJustificacion: async (
    id: number | string,
    comentario?: string,
  ): Promise<any> => {
    const raw = await fetchAPI<any>(`/justificaciones/${id}/aprobar`, {
      method: "PATCH",
      body: JSON.stringify({ comentario_admin: comentario }),
    });
    return adaptarJustificacion(raw);
  },
  rejectJustificacion: async (
    id: number | string,
    motivo?: string,
  ): Promise<any> => {
    const raw = await fetchAPI<any>(`/justificaciones/${id}/rechazar`, {
      method: "PATCH",
      body: JSON.stringify({ comentario_admin: motivo }),
    });
    return adaptarJustificacion(raw);
  },
  deleteJustificacion: async (id: number | string): Promise<void> => {
    await fetchAPI<unknown>(`/justificaciones/${id}`, { method: "DELETE" });
  },
};