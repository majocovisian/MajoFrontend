import { mockSupervisoresChat, mockEmpleadosChat } from "@/mocks/chat.mock";
import { ChatContact, ChatMessage, TipoChat } from "@/types/chat.types";

export const chatService = {
  getContacts: (tipo: TipoChat): ChatContact[] => {
    if (tipo === "admin") {
      return mockSupervisoresChat.map(s => ({ ...s, online: true }));
    }
    if (tipo === "supervisor") {
      return (mockEmpleadosChat as Array<{id: string; nombre: string; avatar: string; cargo: string}>).map(e => ({ 
        id: e.id, 
        nombre: e.nombre, 
        avatar: e.avatar, 
        cargo: e.cargo, 
        online: true,
        email: `${e.id}@majo.com`,
        phone: "+51 987654321"
      }));
    }
    // Empleado ve a supervisores
    return mockSupervisoresChat.map(s => ({ 
      id: s.id, 
      nombre: s.nombre, 
      avatar: s.avatar, 
      cargo: "Supervisor", 
      online: true,
      email: `${s.id}@majo.com`,
      phone: "+51 987654321"
    }));
  },

  getChatHistory: (contactId: string): ChatMessage[] => {
    const saved = localStorage.getItem(`chat_storage_${contactId}`);
    if (saved) return JSON.parse(saved);
    return [{ 
      id: 1, 
      texto: "Hola, ¿en qué puedo ayudarte hoy?", 
      remitente: "majo", 
      hora: "8:00 AM" 
    }];
  },

  saveChatHistory: (contactId: string, history: ChatMessage[]): void => {
    localStorage.setItem(`chat_storage_${contactId}`, JSON.stringify(history));
  }
};
