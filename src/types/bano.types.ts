export type EstadoBano =
  | "disponible"
  | "ocupado"
  | "mantenimiento"
  | "inactivo";

export interface BanoOcupadoPor {
  id: string;
  nombres: string;
  apellidos: string;
  hora_inicio: string;
}

export interface Bano {
  id: string;
  nombre: string;
  piso: string;
  estado: EstadoBano;
  url_imagen: string | null;
  ocupado_por: BanoOcupadoPor | null;
  creado_en: string | null;
  actualizado_en: string | null;
}

export interface BanoTurno {
  id: string;
  id_empleado: string;
  id_bano: string | null;
  fecha: string;
  hora_inicio: string;
  hora_fin: string | null;
  duracion: number | null;
}

export interface BanoDiario {
  id: string;
  id_empleado: string;
  fecha: string;
  tiempo_total: number;
  exceso: number;
}

export interface ExcesoDiarioResponse {
  tiempo_total_min: number;
  tiempo_total_hhmm: string;
  exceso_min: number;
  exceso_hhmm: string;
  limite_min: number;
  restante_min: number;
  turno_activo_segundos: number | null;
}

export type CreateBanoDto = {
  nombre: string;
  piso: string;
  estado?: EstadoBano;
};

export type UpdateBanoDto = Partial<{
  nombre: string;
  piso: string;
  estado: EstadoBano;
  eliminar_imagen: boolean;
}>;

export interface WSBanoActualizado {
  tipo:
    | "ocupado"
    | "liberado"
    | "estado_cambiado"
    | "bano_creado"
    | "bano_eliminado"
    | "bano_reactivado"
    | "liberacion_automatica";
  bano?: Bano;
  diario?: BanoDiario;
  id?: string;
  id_empleado?: string;
  timestamp: string;
}

export interface WSBanoError {
  mensaje: string;
}

export interface HistorialBanoItem {
  id: string;
  id_empleado: string;
  nombre_completo: string;
  foto_perfil: string | null;
  rol: string;
  bano_nombre: string;
  hora_inicio: string;
  hora_fin: string | null;
  duracion_segundos: number;
  en_curso: boolean;
}
