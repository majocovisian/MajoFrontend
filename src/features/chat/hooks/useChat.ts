import { useCallback, useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import {
  chatService,
  BASE_BACKEND,
  type MensajeBackend,
} from "../services/chatService";
import { playNotificationSound } from "@/lib/notification-sound";
import type { ChatContact, ChatMessage, TipoChat } from "@/types/chat.types";

type ChatItem = ChatContact & { draft?: boolean };

export function useChat(tipo: TipoChat) {
  const [conversations, setConversations] = useState<ChatContact[]>([]);
  const [directory, setDirectory] = useState<ChatContact[]>([]);
  const [activeChat, setActiveChatState] = useState<ChatItem | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [respondiendoA, setRespondiendoA] = useState<ChatMessage | null>(null);
  const [muted, setMutedState] = useState(false);

  // Cargar preferencia de silenciado guardada
  useEffect(() => {
    const saved = localStorage.getItem("chat:muted");
    if (saved !== null) setMutedState(saved === "true");
  }, []);

  const setMuted = useCallback((value: boolean | ((prev: boolean) => boolean)) => {
    const nextValue = typeof value === "function" ? value(muted) : value;
    setMutedState(nextValue);
    try {
      localStorage.setItem("chat:muted", String(nextValue));
    } catch {}
  }, [muted]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const myId = useRef<number | null>(null);

  // Refs para acceder a valores actuales dentro de callbacks del socket sin recrearlos
  const activeRef = useRef<ChatItem | null>(null);
  const mutedRef = useRef(muted);

  // ✅ FIX: Actualizar refs dentro de useEffect para evitar el error "Cannot update ref during render"
  useEffect(() => {
    activeRef.current = activeChat;
  }, [activeChat]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const mapMensaje = useCallback(
    (m: MensajeBackend): ChatMessage => ({
      id: m.id,
      texto: m.anulado ? "🚫 Mensaje anulado" : m.texto,
      remitente: m.remitenteId === myId.current ? "usuario" : "majo",
      hora: m.hora,
      editado: m.editado,
      anulado: m.anulado,
      fijado: m.fijado,
      respuestaA: m.respuestaA,
      adjuntos: (m.adjuntos ?? []) as ChatMessage["adjuntos"],
      reacciones: m.reacciones,
    }),
    [],
  );

  const reloadConversations = useCallback(() => {
    chatService
      .getConversaciones()
      .then(setConversations)
      .catch(() => {});
  }, []);

  // 🔌 Carga inicial + Socket
  useEffect(() => {
    let vivo = true;
    let socket: Socket | null = null;

    Promise.all([chatService.getConversaciones(), chatService.getContacts()])
      .then(([convs, dir]) => {
        if (!vivo) return;
        myId.current = Number(dir.miId) || null;
        setConversations(convs);
        setDirectory(dir.contactos ?? []);

        socket = io(BASE_BACKEND, {
          query: { userId: String(myId.current ?? "") },
        });

        socket.on("connect", () =>
          console.log("[chat] 🔌 socket conectado:", socket?.id),
        );

        // Escuchar nuevos mensajes
        socket.on("chat:mensaje_nuevo", ({ conversacionId, mensaje }: any) => {
          const m = mapMensaje(mensaje as MensajeBackend);
          const activo =
            activeRef.current &&
            !activeRef.current.draft &&
            activeRef.current.id === conversacionId;

          if (activo) {
            // Estás en el chat -> actualizar lista sin sonar, y subirla al tope
            setMessages((prev) =>
              prev.some((x) => x.id === m.id) ? prev : [...prev, m],
            );
            setConversations((prev) => {
              const idx = prev.findIndex((c) => c.id === conversacionId);
              if (idx === -1) return prev;
              const actualizada = { ...prev[idx], lastMessage: m.texto };
              const resto = prev.filter((_, i) => i !== idx);
              return [actualizada, ...resto];
            });
          } else {
            // No estás en el chat -> SONAR 🔊, aumentar contador y subirla al tope
            if (!mutedRef.current) playNotificationSound("mensaje");

            setConversations((prev) => {
              const idx = prev.findIndex((c) => c.id === conversacionId);
              if (idx === -1) {
                setTimeout(reloadConversations, 300);
                return prev;
              }
              const actualizada = {
                ...prev[idx],
                lastMessage: m.texto,
                unread: (prev[idx].unread ?? 0) + 1,
              };
              const resto = prev.filter((_, i) => i !== idx);
              return [actualizada, ...resto];
            });
          }
        });

        // Escuchar ediciones
        socket.on("chat:mensaje_editado", (mensaje: any) => {
          setMessages((prev) =>
            prev.map((x) =>
              x.id === mensaje.id
                ? { ...x, texto: mensaje.texto, editado: true }
                : x,
            ),
          );
        });

        // Escuchar anulaciones
        socket.on("chat:mensaje_anulado", (mensaje: any) => {
          setMessages((prev) =>
            prev.map((x) =>
              x.id === mensaje.id
                ? { ...x, anulado: true, texto: "🚫 Mensaje anulado" }
                : x,
            ),
          );
        });

        // Escuchar eliminaciones
        socket.on("chat:mensaje_eliminado", ({ id }: any) => {
          setMessages((prev) => prev.filter((m) => m.id !== id));
        });

        // Escuchar fijados/desfijados
        socket.on("chat:mensaje_fijado", (mensaje: any) => {
          setMessages((prev) =>
            prev.map((x) =>
              x.id === mensaje.id ? { ...x, fijado: mensaje.fijado } : x,
            ),
          );
        });

        // Escuchar reacciones agregadas
        socket.on("chat:reaccion_agregada", ({ idMensaje, emoji }: any) => {
          setMessages((prev) =>
            prev.map((m) => {
              if (m.id !== idMensaje) return m;
              const reacciones = { ...(m.reacciones || {}) };
              reacciones[emoji] = (reacciones[emoji] || 0) + 1;
              return { ...m, reacciones };
            }),
          );
        });

        // Escuchar reacciones eliminadas
        socket.on("chat:reaccion_eliminada", ({ idMensaje, emoji }: any) => {
          setMessages((prev) =>
            prev.map((m) => {
              if (m.id !== idMensaje) return m;
              const reacciones = { ...(m.reacciones || {}) };
              if (reacciones[emoji]) {
                reacciones[emoji] -= 1;
                if (reacciones[emoji] <= 0) delete reacciones[emoji];
              }
              return { ...m, reacciones };
            }),
          );
        });

        // Escuchar cambios de permiso admin
        socket.on("chat:permiso_admin", ({ empleadoId, activo }: any) => {
          setDirectory((prev) =>
            prev.map((c) =>
              String(c.userId) === String(empleadoId)
                ? {
                    ...c,
                    puedeHablarConAdmin: activo,
                    permisoAdminOtorgadoPor: activo ? "Supervisor" : undefined,
                  }
                : c,
            ),
          );
        });
      })
      .catch((e) => console.error("[chat] error cargando", e));

    return () => {
      vivo = false;
      socket?.disconnect();
    };
  }, [mapMensaje, reloadConversations]);

  // Auto-scroll al final cuando hay nuevos mensajes
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const setActiveChat = useCallback(
    (contact: ChatContact | null) => {
      setActiveChatState(contact);
      setEditandoId(null);
      setRespondiendoA(null);
      if (contact && !(contact as ChatItem).draft) {
        setConversations((prev) =>
          prev.map((c) => (c.id === contact.id ? { ...c, unread: 0 } : c)),
        );
        chatService
          .getMessages(contact.id)
          .then((ms) => setMessages(ms.map(mapMensaje)))
          .catch(() => setMessages([]));
      } else {
        setMessages([]);
      }
    },
    [mapMensaje],
  );

  const startConversationWith = useCallback(
    (contact: ChatContact) => {
      const existing = conversations.find((c) => c.userId === contact.userId);
      if (existing) {
        setActiveChat(existing);
        return;
      }
      setActiveChat({ ...contact, draft: true });
    },
    [conversations, setActiveChat],
  );

  const sendMessage = useCallback(
    async (texto: string, archivos: File[] = []) => {
      const chat = activeRef.current;
      if (!chat || (!texto.trim() && archivos.length === 0)) return;

      try {
        let convId: string | null = chat.draft ? null : chat.id;
        if (chat.draft) {
          const started = await chatService.startConversation(
            Number(chat.userId),
          );
          convId = started.id;
        }

        let adjuntos: any[] = [];
        if (archivos.length)
          adjuntos = await chatService.subirAdjuntos(archivos);

        if (editandoId) {
          const updated = await chatService.editarMensaje(
            editandoId,
            texto.trim(),
          );
          setMessages((prev) =>
            prev.map((x) =>
              x.id === editandoId
                ? { ...x, texto: updated.texto, editado: true }
                : x,
            ),
          );
          setEditandoId(null);
        } else {
          const creado = await chatService.sendMessage({
            conversacionId: convId!,
            texto: texto.trim() || "Archivo adjunto",
            adjuntos,
            id_respuesta_a: respondiendoA?.id,
          });
          const m = mapMensaje(creado);
          setMessages((prev) =>
            prev.some((x) => x.id === m.id) ? prev : [...prev, m],
          );
        }

        const last = texto.trim() || "Archivo adjunto";
        if (chat.draft) {
          const real: ChatContact = {
            ...chat,
            draft: false,
            id: convId!,
            conversacionId: convId!,
            lastMessage: last,
            unread: 0,
          };
          setActiveChatState(real);
          setConversations((prev) => [
            real,
            ...prev.filter((c) => c.id !== convId),
          ]);
        } else {
          setConversations((prev) =>
            prev.map((c) =>
              c.id === convId ? { ...c, lastMessage: last } : c,
            ),
          );
        }
        setRespondiendoA(null);
      } catch (e) {
        console.error("[chat] error enviando", e);
      }
    },
    [editandoId, mapMensaje, respondiendoA],
  );

  const anularMessage = useCallback(async (id: number) => {
    try {
      await chatService.anularMensaje(id);
    } catch {}
  }, []);

  const deleteMessage = useCallback(async (id: number) => {
    try {
      await chatService.eliminarMensaje(id);
    } catch {}
  }, []);

  const fijarMessage = useCallback(async (id: number) => {
    try {
      await chatService.fijarMensaje(id);
    } catch {}
  }, []);

  const reaccionarMessage = useCallback(async (id: number, emoji: string) => {
    try {
      await chatService.reaccionarMensaje(id, emoji);
    } catch {}
  }, []);

  const clearConversation = useCallback(() => setMessages([]), []);

  const toggleAdminPermission = useCallback(
    async (contact: ChatContact) => {
      if (tipo !== "supervisor" || contact.tipo !== "empleado") return;
      try {
        const res = await chatService.togglePermisoAdmin(
          String(contact.userId ?? ""),
          !contact.puedeHablarConAdmin,
        );
        setDirectory((prev) =>
          prev.map((c) =>
            c.id === contact.id
              ? {
                  ...c,
                  puedeHablarConAdmin: res.activo,
                  permisoAdminOtorgadoPor: res.activo ? "Tú" : undefined,
                }
              : c,
          ),
        );
        setActiveChatState((prev) =>
          prev?.id === contact.id
            ? { ...prev, puedeHablarConAdmin: res.activo }
            : prev,
        );
      } catch {}
    },
    [tipo],
  );

  const term = busqueda.toLowerCase();
  const filteredConversations = conversations.filter((c) =>
    [c.nombre, c.cargo ?? "", c.equipo ?? "", c.canal]
      .join(" ")
      .toLowerCase()
      .includes(term),
  );

  return {
    contacts: filteredConversations,
    directory,
    activeChat,
    setActiveChat,
    startConversationWith,
    messages,
    busqueda,
    setBusqueda,
    sendMessage,
    anularMessage,
    deleteMessage,
    fijarMessage,
    reaccionarMessage,
    clearConversation,
    toggleAdminPermission,
    editandoId,
    setEditandoId,
    respondiendoA,
    setRespondiendoA,
    scrollRef,
    muted,
    setMuted,
  };
}
