"use client";

import { useEffect } from "react";
import { getChatSocket } from "../services/chatSocket";

/**
 * Conecta el socket de /chat apenas hay sesión activa, sin esperar a que
 * el usuario entre a /chat - así el backend lo cuenta "en línea" en la
 * presencia del chat aunque esté navegando otra sección del sistema.
 * Si más tarde abre /chat, useChatSocket reutiliza esta misma conexión
 * (getChatSocket es un singleton), nunca abre una segunda.
 *
 * La desconexión NO va en el cleanup de este hook (el layout no se
 * desmonta con cada cambio de página dentro del dashboard) sino en
 * useAuth.logout() -> disconnectChatSocket(), que es el único punto real
 * de "se acabó la sesión".
 */
export function useChatPresence(userId: number | string | null | undefined) {
  useEffect(() => {
    if (!userId) return;
    getChatSocket();
  }, [userId]);
}
