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
  /**
   * ✅ NUEVO: calculado por el backend (mismo criterio que valida el envío
   * de mensajes). true si hay un ADMIN (no supervisor) distinto de mí en
   * esta conversación. El frontend usa esto para decidir si debe bloquear
   * el input, sin depender de listas cargadas lateralmente.
   */
  tiene_admin_en_chat?: boolean;
  /** true si el usuario actual puede GESTIONAR este grupo (es su creador o
   * un admin que el creador promovió): editar nombre/foto, agregar y
   * expulsar miembros. Siempre false en chats directos. */
  es_admin_grupo?: boolean;
  /** true SOLO si el usuario actual es quien creó el grupo. Único que puede
   * otorgar/quitar el rol admin a otros y borrar el grupo por completo. */
  es_creador_grupo?: boolean;
  /** id del creador del grupo (null si es chat directo). */
  id_creador_grupo?: number | null;
  /** ids de los miembros promovidos a admin (no incluye al creador). */
  admins_grupo?: number[];
  /** Solo en directos: ISO de la última vez que el otro participante se
   * desconectó (o su ultimo_login si nunca lo vimos conectado). null si
   * está en línea ahora mismo o si nunca se conectó. undefined en grupos. */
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
  // EVENTOS DE SALIDA (Incluyen idEmpleado porque el backend ya no valida con token)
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

  // EVENTOS DE ENTRADA (Respuestas del backend)
  nuevo_mensaje: (mensaje: Mensaje) => void;
  mensaje_actualizado: (mensaje: Mensaje) => void;
  mensaje_leido: (data: {
    id_conversacion: number;
    id_mensaje: number;
    id_empleado: number;
  }) => void;
  usuario_escribiendo: (data: {
    idEmpleado: number; // Cambiado de userId a idEmpleado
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
