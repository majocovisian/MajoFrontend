// src/data/chatMock.ts
import { SupervisorChat } from "@/types/chat";

export const mockSupervisoresChat: SupervisorChat[] = [
  { id: 'sup1', nombre: "Carlos Mendoza", avatar: "https://i.pravatar.cc/150?u=sup1" },
  { id: 'sup2', nombre: "Beatriz Luna", avatar: "https://i.pravatar.cc/150?u=sup2" },
  { id: 'sup3', nombre: "Héctor Soto", avatar: "https://i.pravatar.cc/150?u=sup3" },
];

export const supervisores = [
  { id: "luis", nombre: "LUIS EDUARDO RAMIREZ RIVADENEYRA", avatar: "https://github.com/shadcn.png" },
  { id: "rommy", nombre: "ROMMY DIAZ BEJAR DIAZ BEJAR", avatar: "https://github.com/leerob.png" },
  { id: "miguel", nombre: "MIGUEL EDUARDO BLANCO BRACHO", avatar: "https://github.com/evilrabbit.png" },
];

export const mockEmpleadosChat = [
  { id: 'emp1', nombre: "Luis García", avatar: "https://i.pravatar.cc/150?u=emp1", cargo: "Asesor Comercial" },
  { id: 'emp2', nombre: "Ana Torres", avatar: "https://i.pravatar.cc/150?u=emp2", cargo: "Atención al Cliente" },
  { id: 'emp3', nombre: "Roberto Gómez", avatar: "https://i.pravatar.cc/150?u=emp3", cargo: "Soporte Técnico" },
  { id: 'emp4', nombre: "Lucía Rivas", avatar: "https://i.pravatar.cc/150?u=emp4", cargo: "Asesor Comercial" },
  { id: 'emp5', nombre: "Kevin Smith", avatar: "https://i.pravatar.cc/150?u=emp5", cargo: "Practicante" },
];
