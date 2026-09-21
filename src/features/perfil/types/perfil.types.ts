// src/features/perfil/types/perfil.types.ts
export interface Hijo {
  id: string;
  nombres: string;
  apellidos: string;
  fecha_nacimiento: string;
}

// ✅✅ Bloque G: practicante con instituto/ciclo
export interface Practicante {
  institucion: string | null;
  instituto?: string | null;
  carrera: string | null;
  ciclo: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
}

export interface UserProfile {
  id: string;
  usuario: string;
  correo_empresarial: string | null;
  estado: string;
  ultimo_login: string | null;
  creado_en: string;
  nombres: string;
  apellidos: string;
  fecha_nacimiento: string | null;
  direccion: string | null;
  url_foto_perfil: string | null;
  photoUrl: string | null;
  nacionalidad: string | null;
  distrito: string | null;
  fecha_ingreso: string;
  correo_personal: string | null;
  telefono: string | null;
  whatsapp: string | null;
  telefono_emergencia: string | null;
  contacto_emergencia: string | null;
  tipo_documento: string | null;
  numero_documento: string | null;
  fecha_emision: string | null;
  fecha_vencimiento: string | null;
  banco: string | null;
  numero_cuenta: string | null;
  cci: string | null;
  tipo_moneda: string | null;
  rol: string;
  campana: string | null;
  tipo_empleado: string | null;
  horario: string | null;
  practicante: Practicante | null;
  hijos: Hijo[];
}

export interface UpdateUsuarioPayload {
  nombres?: string;
  apellidos?: string;
  fecha_nacimiento?: string;
  direccion?: string;
  url_foto_perfil?: string | null;
  id_nacionalidad?: number;
  id_distrito?: number;
  correo_personal?: string;
  telefono?: string;
  whatsapp?: string;
  telefono_emergencia?: string;
  contacto_emergencia?: string;
  id_doc_identidad?: number;
  numero_documento?: string;
  fecha_emision?: string;
  fecha_vencimiento?: string;
  id_banco?: number;
  numero_cuenta?: string;
  cci?: string;
  tipo_moneda?: string;
  id_tipo_empleado?: number;
  id_campana?: number;
  id_horario?: number;
  id_ciclo?: number;
}

export interface SelectOption {
  id: string;
  nombre: string;
}