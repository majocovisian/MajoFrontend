// src/data/mock.ts
import { Documento } from "@/types/documentos";

export const todosLosDocumentos: Documento[] = [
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