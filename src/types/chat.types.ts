export interface ChatContact {
  id: string;
  userId?: number;
  conversacionId?: string;
  draft?: boolean;
  nombre: string;
  avatar: string;
  tipo: "admin" | "supervisor" | "empleado" | "equipo" | "grupo";
  canal: "administracion" | "supervision" | "equipo" | "supervisores";
  cargo?: string;
  equipo?: string;
  supervisor?: string;
  puedeHablarConAdmin?: boolean;
  permisoAdminOtorgadoPor?: string;
  unread?: number;
  lastMessage?: string;
  online?: boolean;
  email?: string;
}

export interface ChatAttachment {
  id: string;
  name: string;
  type: "imagen" | "archivo" | "audio";
  url: string;
  size: string;
}

export interface ChatReaction {
  emoji: string;
  count: number;
  users?: number[];
}

export interface ChatMessage {
  id: number;
  texto: string;
  remitente: "usuario" | "majo";
  hora: string;
  editado?: boolean;
  anulado?: boolean;
  fijado?: boolean;
  respuestaA?: number | null;
  adjuntos?: ChatAttachment[];
  reacciones?: Record<string, number>;
}

export type TipoChat = "admin" | "supervisor" | "empleado";
