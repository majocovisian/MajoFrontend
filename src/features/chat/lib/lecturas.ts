import type { Conversacion } from "@/types/chat.types";

export function leidoPorTodos(conversacion: Conversacion, idMensaje: number, userId: number) {
  const otros = (conversacion.participantes ?? []).filter((id) => id !== userId);
  return otros.length > 0 && otros.every((id) => (conversacion.lecturas?.[id] ?? 0) >= idMensaje);
}
