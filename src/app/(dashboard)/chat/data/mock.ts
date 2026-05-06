export const mockSupervisores = [
  { id: 'sup1', nombre: "Carlos Mendoza", avatar: "https://i.pravatar.cc/150?u=sup1", cargo: "Supervisor de Ventas" },
  { id: 'sup2', nombre: "Beatriz Luna", avatar: "https://i.pravatar.cc/150?u=sup2", cargo: "Coordinadora RRHH" },
  { id: 'sup3', nombre: "Héctor Soto", avatar: "https://i.pravatar.cc/150?u=sup3", cargo: "Jefe de Operaciones" },
];

export const mockEmpleados = [
  { id: 'emp1', nombre: "Luis García", avatar: "https://i.pravatar.cc/150?u=emp1", cargo: "Asesor Comercial" },
  { id: 'emp2', nombre: "Ana Torres", avatar: "https://i.pravatar.cc/150?u=emp2", cargo: "Atención al Cliente" },
  { id: 'emp3', nombre: "Roberto Gómez", avatar: "https://i.pravatar.cc/150?u=emp3", cargo: "Soporte Técnico" },
  { id: 'emp4', nombre: "Lucía Rivas", avatar: "https://i.pravatar.cc/150?u=emp4", cargo: "Asesor Comercial" },
  { id: 'emp5', nombre: "Kevin Smith", avatar: "https://i.pravatar.cc/150?u=emp5", cargo: "Practicante" },
];

// src/data/mock.ts

export const supervisores = [
  { id: "luis", nombre: "LUIS EDUARDO RAMIREZ RIVADENEYRA", avatar: "https://github.com/shadcn.png" },
  { id: "rommy", nombre: "ROMMY DIAZ BEJAR DIAZ BEJAR", avatar: "https://github.com/leerob.png" },
  { id: "miguel", nombre: "MIGUEL EDUARDO BLANCO BRACHO", avatar: "https://github.com/evilrabbit.png" },
];

export const todosLosDocumentos = [
  { 
    id: "1", 
    nombre: "I.E. Análisis de Requisitos", 
    supervisorId: "luis", 
    supervisor: "Luis Ramirez", 
    area: "Sistemas", 
    fecha: "2026-04-20", 
    descripcion: "Documentación técnica inicial del sistema", 
    mes: "abril_2026",
    foto: "https://github.com/shadcn.png"
  },
  { 
    id: "2", 
    nombre: "Control de Asistencia", 
    supervisorId: "rommy", 
    supervisor: "Rommy Diaz", 
    area: "RRHH", 
    fecha: "2026-02-12", 
    descripcion: "Reporte de ingresos del personal", 
    mes: "febrero_2026",
    foto: "https://github.com/leerob.png"
  },
  { 
    id: "3", 
    nombre: "Feedback de Calidad", 
    supervisorId: "luis", 
    supervisor: "Luis Ramirez", 
    area: "Calidad", 
    fecha: "2026-01-05", 
    descripcion: "Auditoría interna de procesos", 
    mes: "enero_2026",
    foto: "https://github.com/shadcn.png"
  },
  { 
    id: "4", 
    nombre: "Planificación de Ventas", 
    supervisorId: "miguel", 
    supervisor: "Miguel Blanco", 
    area: "Ventas", 
    fecha: "2026-03-10", 
    descripcion: "Estrategia comercial Q1", 
    mes: "marzo_2026",
    foto: "https://github.com/evilrabbit.png"
  },
];

