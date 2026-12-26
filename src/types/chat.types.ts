export interface UsuarioChat {
  id: number;
  usuario: string;
  ultimo_login: string | null;
  usuario_detalle: {
    nombres: string;
    apellidos: string;
    url_foto_perfil: string | null;
    fecha_ingreso: string;
    rol: { nombre: string };
    tipo_empleado: { nombre: string };
  } | null;
  equipo_miembro: {
    equipo: { nombre: string };
  }[];
}

export interface Adjunto {
  id: number;
  nombre: string;
  tipo: string;
  url: string;
  size: number | null;
  creado_en: string;
}

export interface Reaccion {
  id: number;
  id_mensaje: number;
  id_empleado: number;
  emoji: string;
  creado_en: string | null;
}

export interface Mensaje {
  id: number;
  id_conversacion: number;
  id_remitente: number;
  texto: string | null;
  editado: boolean;
  editado_en: string | null;
  anulado: boolean;
  fijado_en: string | null;
  id_respuesta_a: number | null;
  respuesta_original_eliminada: boolean;
  creado_en: string;
  remitente: UsuarioChat;
  adjuntos: Adjunto[];
  reacciones: Reaccion[];
  respuesta_a: {
    id: number;
    remitente: {
      id: number;
      usuario_detalle: {
        nombres: string;
        apellidos: string;
      } | null;
    };
    texto: string | null;
  } | null;
}

export interface Conversacion {
  id: number;
  tipo: "directo" | "grupo";
  nombre: string | null;
  url_foto: string | null;
  url_avatar: string | null;
  fijado: boolean;
  notificaciones_activas: boolean;
  ultimo_mensaje: Mensaje | null;
  no_leidos: number;
  participantes: number[];
  ultimo_mensaje_leido_id: number | null;
  lecturas?: Record<number, number>;
  tiene_admin_en_chat?: boolean;
  es_admin_grupo?: boolean;
  es_creador_grupo?: boolean;
  id_creador_grupo?: number | null;
  admins_grupo?: number[];
  otro_participante_ultimo_login?: string | null;
}

export interface CrearMensajeDto {
  id_conversacion: number;
  texto?: string;
  id_respuesta_a?: number;
  adjuntos?: {
    nombre: string;
    tipo: string;
    url: string;
    size?: number;
  }[];
}

export interface CrearConversacionDto {
  tipo: "directo" | "grupo";
  nombre?: string;
  participantes: number[];
  url_avatar?: string;
}

export interface ActualizarMensajeDto {
  texto?: string;
  editado?: boolean;
  editado_en?: string;
  anulado?: boolean;
  fijado_en?: string | null;
}

export interface SocketEvents {
  enviar_mensaje: (dto: CrearMensajeDto & { idEmpleado: number }) => void;
  actualizar_mensaje: (data: {
    id_mensaje: number;
    datos: ActualizarMensajeDto;
    idEmpleado: number;
  }) => void;
  marcar_leido: (data: {
    id_conversacion: number;
    id_mensaje: number;
    idEmpleado: number;
  }) => void;
  escribiendo: (data: { id_conversacion: number; idEmpleado: number }) => void;
  agregar_reaccion: (data: {
    id_mensaje: number;
    emoji: string;
    idEmpleado: number;
  }) => void;
  quitar_reaccion: (data: {
    id_mensaje: number;
    emoji: string;
    idEmpleado: number;
  }) => void;
  eliminar_conversacion_para_mi: (data: {
    id_conversacion: number;
    idEmpleado: number;
  }) => void;
  eliminar_conversacion_para_todos: (data: {
    id_conversacion: number;
    idEmpleado: number;
  }) => void;

  nuevo_mensaje: (mensaje: Mensaje) => void;
  mensaje_actualizado: (mensaje: Mensaje) => void;
  mensaje_leido: (data: {
    id_conversacion: number;
    id_mensaje: number;
    id_empleado: number;
  }) => void;
  usuario_escribiendo: (data: {
    idEmpleado: number;
    id_conversacion: number;
  }) => void;
  reaccion_agregada: (reaccion: Reaccion) => void;
  reaccion_quitada: (data: {
    id_mensaje: number;
    id_empleado: number;
    emoji: string;
  }) => void;
  conversacion_eliminada: (data: { id_conversacion: number }) => void;
  sonido_notificacion: () => void;
  permiso_admin_actualizado: (data: {
    idEmpleado: number;
    permitido: boolean;
  }) => void;
  usuarios_en_linea_inicial: (data: { ids: number[] }) => void;
  usuario_conectado: (data: { idEmpleado: number }) => void;
  usuario_desconectado: (data: {
    idEmpleado: number;
    ultimaConexion: string;
  }) => void;
}

export interface InfoTipoArchivo {
  icon: string;
  color: string;
  label: string;
}

export interface AudioGrabado {
  blob: Blob;
  url: string;
  size: number;
  tipo: string;
}

export interface UseAudioRecorderResult {
  grabando: boolean;
  duracionSegundos: number;
  iniciarGrabacion: () => Promise<void>;
  detenerGrabacion: () => void;
  cancelarGrabacion: () => void;
}
