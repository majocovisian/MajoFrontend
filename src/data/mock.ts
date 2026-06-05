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

// Añadir a src/data/mock.ts
export const recibosHonorarios = [
  { id: 1, empleado: "AARON SANCHEZ PINEDA", estado: "Subido", fecha: "19/03/24" },
  { id: 2, empleado: "ANDRE FABRIZZIO LLERENA DELGADO", estado: "En Proceso", fecha: "14/04/24" },
  { id: 3, empleado: "ANDREINA ALESSANDRA RIVADENEYRA QUISPE", estado: "No subido", fecha: "---" },
  { id: 4, empleado: "ARIANA VALENTINA HUACCHA MELGAREJO", estado: "No subido", fecha: "---" },
  { id: 5, empleado: "CARMEN LILIANA BARRERA QUINTERO", estado: "En Proceso", fecha: "20/03/24" },
];