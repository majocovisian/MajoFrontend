export interface ChatContact {
  id: string;
  nombre: string;
  avatar: string;
  cargo?: string;
  online?: boolean;
  email?: string;
  phone?: string;
}

export interface ChatMessage {
  id: number;
  texto: string;
  remitente: "usuario" | "majo";
  hora: string;
  editado?: boolean;
  anulado?: boolean;
}

export type TipoChat = "admin" | "supervisor" | "empleado";

// Exportamos explícitamente los nombres que los mocks y componentes antiguos necesitan
export type SupervisorChat = ChatContact;
export type MensajeChat = ChatMessage;
