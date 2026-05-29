export interface ChatContact {
  id: string;
  nombre: string;
  avatar: string;
  tipo: "admin" | "supervisor" | "empleado" | "equipo";
  canal: "administracion" | "supervision" | "equipo" | "supervisores";
  cargo?: string;
  equipoId?: string;
  equipo?: string;
  supervisorId?: string;
  supervisor?: string;
  puedeHablarConAdmin?: boolean;
  permisoAdminOtorgadoPor?: string;
  unread?: number;
  lastMessage?: string;
  online?: boolean;
  email?: string;
  phone?: string;
}

export interface ChatAttachment {
  id: string;
  name: string;
  type: "imagen" | "archivo";
  url: string;
  size: string;
}

export interface ChatMessage {
  id: number;
  texto: string;
  remitente: "usuario" | "majo";
  hora: string;
  editado?: boolean;
  anulado?: boolean;
  adjuntos?: ChatAttachment[];
}

export type TipoChat = "admin" | "supervisor" | "empleado";

// Exportamos explícitamente los nombres que los mocks y componentes antiguos necesitan
export type SupervisorChat = ChatContact;
export type MensajeChat = ChatMessage;
