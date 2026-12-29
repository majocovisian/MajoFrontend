export type EstadoJustificacion = "pendiente" | "aprobado" | "rechazado";
export type RolSolicitanteJustificacion = "supervisor" | "admin";

export interface JustificacionRaw {
  id: string;
  id_supervisor: string;
  id_empleado: string;
  tipo_justificacion: string;
  fecha_inicio: string;
  fecha_fin: string;
  motivo: string;
  archivo_nombre: string | null;
  archivo_ruta: string | null;
  estado: EstadoJustificacion;
  comentario_admin: string | null;
  comentario_supervisor: string | null;
  id_respondio: string | null;
  fecha_respuesta: string | null;
  creado_en: string;
  actualizado_en: string;
  usuario_justificacion_id_empleadoTousuario?: {
    usuario_detalle?: { nombres: string; apellidos: string };
  };
  usuario_justificacion_id_supervisorTousuario?: {
    usuario_detalle?: { nombres: string; apellidos: string };
  };
  justificacion_dia?: { fecha: string }[];
}

export interface DocumentoJustificacion {
  originalName: string;
  url: string | null;
  tieneArchivo: boolean;
}

export interface Justificacion {
  id: number;
  empleadoId: number;
  empleado: string;
  codigo: string;
  tipo: string;
  estado: EstadoJustificacion;
  solicitanteRol: "supervisor" | "admin";
  supervisor: string;
  fechaInicio: string;
  fechaFin: string;
  fechas: string;
  casoDetalle: string;
  documento: {
    originalName: string;
    url: string | null;
    tieneArchivo: boolean;
  };
  comentarioAdmin?: string;
  creadoEn: string;
  actualizadoEn: string;
  raw?: any;
}

export type JustificacionesPorEstado = Record<
  EstadoJustificacion,
  Justificacion[]
>;

export interface CrearJustificacionPayload {
  id_empleado: string;
  tipo_justificacion: string;
  fecha_inicio: string;
  fecha_fin: string;
  motivo: string;
  archivo: File | null;
}

export const etiquetaEstado: Record<EstadoJustificacion, string> = {
  pendiente: "Pendiente",
  aprobado: "Aprobado",
  rechazado: "Desaprobado",
};

export interface JustificacionNotificationPayload {
  tipo: "subida" | "aprobada" | "rechazada";
  destinatarioId: string;
  justificacion: any;
}
