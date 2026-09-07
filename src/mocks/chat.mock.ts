interface ChatContact {
  id: string;
  nombre: string;
  avatar: string;
  tipo: "admin" | "supervisor" | "empleado" | "equipo";
  canal: string;
  cargo: string;
  equipoId?: string;
  equipo?: string;
  supervisorId?: string;
  supervisor?: string;
  online: boolean;
  email?: string;
  phone?: string;
  unread?: number;
  lastMessage: string;
  puedeHablarConAdmin?: boolean;
  permisoAdminOtorgadoPor?: string;
}

export const adminChatContact: ChatContact = {
  id: "admin-keneth",
  nombre: "Keneth David",
  avatar: "/images/Hu.webp",
  tipo: "admin",
  canal: "administracion",
  cargo: "Administrador",
  online: true,
  email: "keneth@majo.pe",
  phone: "+51 900 111 222",
  lastMessage: "Mesa administrativa disponible.",
};

export const mockSupervisoresChat: ChatContact[] = [
  {
    id: "sup-keneth",
    nombre: "Keneth David",
    avatar: "https://i.pravatar.cc/150?u=sup-keneth",
    tipo: "supervisor",
    canal: "supervision",
    cargo: "Supervisor de Operaciones",
    equipoId: "EQ-001",
    equipo: "Equipo Alfa",
    online: true,
    email: "keneth.supervisor@majo.pe",
    phone: "+51 900 111 222",
    unread: 2,
    lastMessage: "Revisemos pendientes del equipo.",
  },
  {
    id: "sup-luis",
    nombre: "Luis Sosa",
    avatar: "https://i.pravatar.cc/150?u=sup-luis",
    tipo: "supervisor",
    canal: "supervision",
    cargo: "Supervisor Comercial",
    equipoId: "EQ-002",
    equipo: "Equipo Centinela",
    online: true,
    email: "luis.sosa@majo.pe",
    phone: "+51 900 333 444",
    lastMessage: "Equipo con cierre semanal.",
  },
  {
    id: "sup-carlos",
    nombre: "Carlos Ruiz",
    avatar: "https://i.pravatar.cc/150?u=sup-carlos",
    tipo: "supervisor",
    canal: "supervision",
    cargo: "Supervisor de Calidad",
    equipoId: "EQ-003",
    equipo: "Equipo Prisma",
    online: false,
    email: "carlos.ruiz@majo.pe",
    phone: "+51 900 555 666",
    lastMessage: "Dejo reporte para mañana.",
  },
];

export const mockEmpleadosChat: ChatContact[] = [
  {
    id: "emp-aaron",
    nombre: "Aaron Sanchez Pineda",
    avatar: "https://i.pravatar.cc/150?u=emp-aaron",
    tipo: "empleado",
    canal: "equipo",
    cargo: "Asesor",
    equipoId: "EQ-001",
    equipo: "Equipo Alfa",
    supervisorId: "sup-keneth",
    supervisor: "Keneth David",
    puedeHablarConAdmin: true,
    permisoAdminOtorgadoPor: "Keneth David",
    online: true,
    email: "aaron.sanchez@majo.pe",
    phone: "+51 901 111 001",
    unread: 1,
    lastMessage: "Recibido, lo reviso hoy.",
  },
  {
    id: "emp-andre",
    nombre: "Andre Fabrizzio Llerena",
    avatar: "https://i.pravatar.cc/150?u=emp-andre",
    tipo: "empleado",
    canal: "equipo",
    cargo: "Vendedor",
    equipoId: "EQ-001",
    equipo: "Equipo Alfa",
    supervisorId: "sup-keneth",
    supervisor: "Keneth David",
    puedeHablarConAdmin: false,
    online: true,
    email: "andre.llerena@majo.pe",
    phone: "+51 901 111 002",
    lastMessage: "Pendiente autorización admin.",
  },
  {
    id: "emp-carmen",
    nombre: "Carmen Barrera Quintero",
    avatar: "https://i.pravatar.cc/150?u=emp-carmen",
    tipo: "empleado",
    canal: "equipo",
    cargo: "Fidelización",
    equipoId: "EQ-002",
    equipo: "Equipo Centinela",
    supervisorId: "sup-luis",
    supervisor: "Luis Sosa",
    puedeHablarConAdmin: true,
    permisoAdminOtorgadoPor: "Luis Sosa",
    online: false,
    email: "carmen.barrera@majo.pe",
    phone: "+51 901 222 001",
    lastMessage: "Adjunté evidencia.",
  },
  {
    id: "emp-maria",
    nombre: "Maria Gonzalez Lopez",
    avatar: "https://i.pravatar.cc/150?u=emp-maria",
    tipo: "empleado",
    canal: "equipo",
    cargo: "Vendedora",
    equipoId: "EQ-002",
    equipo: "Equipo Centinela",
    supervisorId: "sup-luis",
    supervisor: "Luis Sosa",
    puedeHablarConAdmin: false,
    online: true,
    email: "maria.gonzalez@majo.pe",
    phone: "+51 901 222 002",
    lastMessage: "Confirmo asistencia.",
  },
  {
    id: "emp-carlos",
    nombre: "Carlos Ruiz Zafon",
    avatar: "https://i.pravatar.cc/150?u=emp-carlos",
    tipo: "empleado",
    canal: "equipo",
    cargo: "Cerrador",
    equipoId: "EQ-003",
    equipo: "Equipo Prisma",
    supervisorId: "sup-carlos",
    supervisor: "Carlos Ruiz",
    puedeHablarConAdmin: false,
    online: true,
    email: "carlos.zafon@majo.pe",
    phone: "+51 901 333 001",
    lastMessage: "Listo para revisión.",
  },
];

export const mockEquipoChannels: ChatContact[] = [
  {
    id: "team-EQ-001",
    nombre: "Equipo Alfa",
    avatar: "",
    tipo: "equipo",
    canal: "equipo",
    cargo: "Canal grupal",
    equipoId: "EQ-001",
    equipo: "Equipo Alfa",
    supervisorId: "sup-keneth",
    supervisor: "Keneth David",
    online: true,
    lastMessage: "Canal del equipo operativo.",
  },
  {
    id: "team-EQ-002",
    nombre: "Equipo Centinela",
    avatar: "",
    tipo: "equipo",
    canal: "equipo",
    cargo: "Canal grupal",
    equipoId: "EQ-002",
    equipo: "Equipo Centinela",
    supervisorId: "sup-luis",
    supervisor: "Luis Sosa",
    online: true,
    lastMessage: "Seguimiento diario.",
  },
  {
    id: "team-EQ-003",
    nombre: "Equipo Prisma",
    avatar: "",
    tipo: "equipo",
    canal: "equipo",
    cargo: "Canal grupal",
    equipoId: "EQ-003",
    equipo: "Equipo Prisma",
    supervisorId: "sup-carlos",
    supervisor: "Carlos Ruiz",
    online: true,
    lastMessage: "Reorganización operativa.",
  },
];

export const supervisorGroupChannel: ChatContact = {
  id: "group-supervisores",
  nombre: "Supervisores",
  avatar: "",
  tipo: "equipo",
  canal: "supervisores",
  cargo: "Canal grupal",
  equipo: "Mesa de supervisión",
  online: true,
  lastMessage: "Canal privado de supervisores.",
};

export const supervisores = mockSupervisoresChat.map((supervisor) => ({
  id: supervisor.id,
  nombre: supervisor.nombre,
  avatar: supervisor.avatar,
}));
