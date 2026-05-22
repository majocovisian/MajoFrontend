// src/types/chat.ts

export interface SupervisorChat {
  id: string;
  nombre: string;
  avatar: string;
}

export interface MensajeChat {
  id: number;
  texto: string;
  remitente: "usuario" | "majo";
  hora: string;
  editado?: boolean;
  anulado?: boolean;
}
