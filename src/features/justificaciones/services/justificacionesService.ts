import { api } from "@/lib/axios";
import type {
  Justificacion,
  JustificacionRaw,
  CrearJustificacionPayload,
} from "@/types/justificacion.types";

// justificacionesService.ts
const extraerBody = <T>(res: any): T => {
  // Soporta ambos casos: si el interceptor ya extrajo .data o si vino raw
  const body = res?.data !== undefined ? res.data : res;
  return body as T;
};

// Formatea un rango de fechas legible: igual => "05/02/2026"; distinto => "05/02 - 07/02/2026"
const formatearRango = (inicio: string, fin: string): string => {
  const fmt = (iso: string) => {
    const [y, m, d] = iso.slice(0, 10).split("-");
    return `${d}/${m}/${y}`;
  };
  return inicio.slice(0, 10) === fin.slice(0, 10)
    ? fmt(inicio)
    : `${fmt(inicio)} - ${fmt(fin)}`;
};

// Adapta la respuesta cruda del backend al formato que consume la UI de la lista
const adaptarJustificacion = (raw: JustificacionRaw): Justificacion => {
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
    raw,
  };
};

export const justificacionesService = {
  // Crea una justificacion (multipart/form-data: campos + 1 archivo opcional)
  crearJustificacion: async (
    payload: CrearJustificacionPayload,
  ): Promise<Justificacion> => {
    const formData = new FormData();
    formData.append("id_empleado", payload.id_empleado);
    formData.append("tipo_justificacion", payload.tipo_justificacion);
    formData.append("fecha_inicio", payload.fecha_inicio);
    formData.append("fecha_fin", payload.fecha_fin);
    formData.append("motivo", payload.motivo);
    if (payload.archivo) formData.append("archivo", payload.archivo);

    const res = await api.post(`/api/justificaciones`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return adaptarJustificacion(extraerBody<JustificacionRaw>(res));
  },

  // Lista justificaciones: Admin ve todas, Supervisor solo las suyas (filtra el backend por rol)
  getJustificaciones: async (filtros?: {
    estado?: string;
    id_empleado?: string;
  }) => {
    const res = await api.get(`/api/justificaciones`, { params: filtros });
    const raw = extraerBody<JustificacionRaw[]>(res);
    return Array.isArray(raw) ? raw.map(adaptarJustificacion) : [];
  },

  // Detalle de una justificacion
  getJustificacion: async (id: number | string): Promise<Justificacion> => {
    const res = await api.get(`/api/justificaciones/${id}`);
    return adaptarJustificacion(extraerBody<JustificacionRaw>(res));
  },

  // Aprueba una justificacion (solo Admin); comentario opcional
  approveJustificacion: async (
    id: number | string,
    comentario?: string,
  ): Promise<Justificacion> => {
    const res = await api.patch(`/api/justificaciones/${id}/aprobar`, {
      comentario_admin: comentario,
    });
    return adaptarJustificacion(extraerBody<JustificacionRaw>(res));
  },

  // Rechaza una justificacion (solo Admin); motivo/comentario opcional
  rejectJustificacion: async (
    id: number | string,
    motivo?: string,
  ): Promise<Justificacion> => {
    const res = await api.patch(`/api/justificaciones/${id}/rechazar`, {
      comentario_admin: motivo,
    });
    return adaptarJustificacion(extraerBody<JustificacionRaw>(res));
  },
};
