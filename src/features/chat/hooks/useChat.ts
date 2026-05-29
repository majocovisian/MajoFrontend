import { useState, useCallback, useRef } from "react";
import { chatService } from "../services/chatService";
import type { ChatAttachment, ChatContact, ChatMessage, TipoChat } from "@/types/chat.types";

export function useChat(tipo: TipoChat) {
  const initialContacts = chatService.getContacts(tipo);

  const [contacts, setContacts] = useState<ChatContact[]>(initialContacts);
  const [activeChat, setActiveChat] = useState<ChatContact | null>(initialContacts[0] ?? null);
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    initialContacts[0] ? chatService.getChatHistory(initialContacts[0].id) : []
  );
  const [busqueda, setBusqueda] = useState("");
  const [editandoId, setEditandoId] = useState<number | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleSetActiveChat = useCallback((contact: ChatContact | null) => {
    setActiveChat(contact);
    if (contact) {
      const history = chatService.getChatHistory(contact.id);
      setMessages(history);
      setEditandoId(null);
    }
  }, []);

  // Guardar historial al actualizar mensajes
  const persistMessages = useCallback((newMessages: ChatMessage[]) => {
    setMessages(newMessages);
    if (activeChat) {
      chatService.saveChatHistory(activeChat.id, newMessages);
    }
  }, [activeChat]);

  const sendMessage = useCallback((texto: string, adjuntos: ChatAttachment[] = []) => {
    if (!texto.trim() && adjuntos.length === 0) return;

    setMessages(prev => {
      let updated: ChatMessage[];
      if (editandoId) {
        updated = prev.map(m => m.id === editandoId ? { ...m, texto, editado: true } : m);
        setEditandoId(null);
      } else {
        const newMsg: ChatMessage = {
          id: Date.now(),
          texto: texto.trim() || "Archivo adjunto",
          remitente: "usuario",
          hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          adjuntos,
        };
        updated = [...prev, newMsg];
      }
      if (activeChat) {
        chatService.saveChatHistory(activeChat.id, updated);
      }
      return updated;
    });
  }, [editandoId, activeChat]);

  const anularMessage = useCallback((id: number) => {
    setMessages(prev => {
      const updated = prev.map(m => m.id === id ? { ...m, texto: "🚫 Mensaje anulado", anulado: true } : m);
      if (activeChat) chatService.saveChatHistory(activeChat.id, updated);
      return updated;
    });
  }, [activeChat]);

  const deleteMessage = useCallback((id: number) => {
    setMessages(prev => {
      const updated = prev.filter(m => m.id !== id);
      if (activeChat) chatService.saveChatHistory(activeChat.id, updated);
      return updated;
    });
  }, [activeChat]);

  const clearConversation = useCallback(() => {
    setMessages([]);
    if (activeChat) chatService.saveChatHistory(activeChat.id, []);
  }, [activeChat]);

  const toggleAdminPermission = useCallback((contact: ChatContact) => {
    if (tipo !== "supervisor" || contact.tipo !== "empleado") return;
    const updated = chatService.setAdminPermission(contact.id, !contact.puedeHablarConAdmin);
    if (!updated) return;

    setContacts((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    setActiveChat((prev) => (prev?.id === updated.id ? updated : prev));
  }, [tipo]);

  const filteredContacts = contacts.filter(c => {
    const term = busqueda.toLowerCase();
    return [c.nombre, c.cargo ?? "", c.equipo ?? "", c.supervisor ?? "", c.canal]
      .join(" ")
      .toLowerCase()
      .includes(term);
  });

  return {
    contacts: filteredContacts,
    activeChat,
    setActiveChat: handleSetActiveChat,
    messages,
    busqueda,
    setBusqueda,
    sendMessage,
    anularMessage,
    deleteMessage,
    clearConversation,
    toggleAdminPermission,
    editandoId,
    setEditandoId,
    scrollRef,
    persistMessages
  };
}
