import {
  adminChatContact,
  mockEmpleadosChat,
  mockEquipoChannels,
  mockSupervisoresChat,
  supervisorGroupChannel,
} from "@/mocks/chat.mock";
import type { ChatContact, ChatMessage, TipoChat } from "@/types/chat.types";

const CURRENT_SUPERVISOR_ID = "sup-keneth";
const CURRENT_EMPLOYEE_ID = "emp-aaron";

function uniqueById(items: ChatContact[]) {
  return Array.from(new Map(items.map((item) => [item.id, item])).values());
}

export const chatService = {
  getContacts: (tipo: TipoChat): ChatContact[] => {
    if (tipo === "admin") {
      return uniqueById([
        ...mockSupervisoresChat.map((item) => ({ ...item, canal: "supervision" as const })),
      ]);
    }

    if (tipo === "supervisor") {
      const myTeam = mockEmpleadosChat.filter((employee) => employee.supervisorId === CURRENT_SUPERVISOR_ID);
      const otherSupervisors = mockSupervisoresChat.filter((supervisor) => supervisor.id !== CURRENT_SUPERVISOR_ID);
      const myTeamChannel = mockEquipoChannels.filter((channel) => channel.supervisorId === CURRENT_SUPERVISOR_ID);
      return uniqueById([
        adminChatContact,
        supervisorGroupChannel,
        ...myTeamChannel,
        ...myTeam,
        ...otherSupervisors.map((item) => ({ ...item, canal: "supervision" as const })),
      ]);
    }

    const currentEmployee = mockEmpleadosChat.find((employee) => employee.id === CURRENT_EMPLOYEE_ID) ?? mockEmpleadosChat[0];
    const supervisor = mockSupervisoresChat.find((item) => item.id === currentEmployee.supervisorId);
    const teamChannel = mockEquipoChannels.find((channel) => channel.equipoId === currentEmployee.equipoId);
    const teammates = mockEmpleadosChat.filter((employee) => employee.equipoId === currentEmployee.equipoId && employee.id !== currentEmployee.id);
    const adminAccess = currentEmployee.puedeHablarConAdmin
      ? [{ ...adminChatContact, permisoAdminOtorgadoPor: currentEmployee.permisoAdminOtorgadoPor }]
      : [];

    return uniqueById([
      ...(supervisor ? [supervisor] : []),
      ...(teamChannel ? [teamChannel] : []),
      ...teammates,
      ...adminAccess,
    ]);
  },

  getChatHistory: (contactId: string): ChatMessage[] => {
    const saved = localStorage.getItem(`chat_storage_${contactId}`);
    if (saved) return JSON.parse(saved) as ChatMessage[];
    return [
      {
        id: 1,
        texto: "Canal habilitado según permisos del sistema. Puedes enviar mensajes, archivos o imágenes.",
        remitente: "majo",
        hora: "08:00",
      },
    ];
  },

  saveChatHistory: (contactId: string, history: ChatMessage[]): void => {
    localStorage.setItem(`chat_storage_${contactId}`, JSON.stringify(history));
  },

  setAdminPermission: (employeeId: string, enabled: boolean): ChatContact | null => {
    const employee = mockEmpleadosChat.find((item) => item.id === employeeId);
    if (!employee) return null;

    employee.puedeHablarConAdmin = enabled;
    employee.permisoAdminOtorgadoPor = enabled ? "Keneth David" : undefined;
    return { ...employee };
  },
};
