"use client";

import { NewChatModal } from "./NewChatModal";

interface NewGroupModalProps {
  abierto: boolean;
  usuarios: any[];
  usuariosEnLinea: Set<number>;
  onCrear: (
    participantes: number[],
    nombre?: string,
    url_avatar?: string,
  ) => void;
  onCerrar: () => void;
  userId?: number;
  tienePermisoAdmin?: boolean;
  esAdminGlobal?: boolean;
}

export function NewGroupModal(props: NewGroupModalProps) {
  return <NewChatModal {...props} forzarGrupo={true} />;
}
