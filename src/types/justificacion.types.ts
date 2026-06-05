export type EstadoJustificacion = "Pendiente" | "Aprobado" | "Desaprobado";
export type RolSolicitanteJustificacion = "empleado" | "supervisor";

export interface DocumentoJustificacion {
  originalName: string;
  mimeType: string;
  sizeLabel: string;
  uploadedAt: string;
  previewTitle: string;
  previewText: string;
}

export interface Justificacion {
  id: string | number;
  empleado: string;
  codigo: string;
  tipo: string;
  estado: EstadoJustificacion;
  solicitanteRol: RolSolicitanteJustificacion;
  casos: number;
  fechaInicio: string;
  fechaFin: string;
  fechas: string;
  casoDetalle: string;
  dept: string;
  documento: DocumentoJustificacion;
  comentarioAdmin?: string;
}

export type JustificacionesPorEstado = Record<EstadoJustificacion, Justificacion[]>;
