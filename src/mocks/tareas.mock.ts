import { initialEmployeesData } from "@/mocks/empleados.mock";
import type { Tarea, TareaPersona } from "@/types/tarea.types";
import type { Empleado } from "@/types/empleado.types";

// 1. EL TRADUCTOR: Convierte nuestro Empleado al formato que exige la Tarea
const mapEmpleadoATareaPersona = (emp: Empleado): TareaPersona => {
  let rolFormateado: "admin" | "supervisor" | "empleado" = "empleado";
  if (emp.type === "Administrador") rolFormateado = "admin";
  if (emp.type === "Supervisor") rolFormateado = "supervisor";

  return {
    id: String(emp.id), // Convertimos a string para evitar choques con el ID de la tarea
    nombre: `${emp.name} ${emp.apellidos || ""}`.trim(),
    rol: rolFormateado,
    departamento: emp.area || "General",
    email: emp.email || "",
  };
};

// 2. EXPORTAMOS LA LISTA DINÁMICA: Solo usamos empleados activos
export const tareaPersonasMock: TareaPersona[] = initialEmployeesData
  .filter((emp) => emp.status === "Activo")
  .map(mapEmpleadoATareaPersona);

// Extraemos a nuestros usuarios reales para asignarles las tareas
const admin = tareaPersonasMock.find((p) => p.id === "1") || tareaPersonasMock[0]; // Carlos Espinoza
const supervisorSlamin = tareaPersonasMock.find((p) => p.id === "2") || tareaPersonasMock[1]; // Luis Martínez
const supervisorComun = tareaPersonasMock.find((p) => p.id === "8") || tareaPersonasMock[2]; // Carlos Ruiz

const empLeonardo = tareaPersonasMock.find((p) => p.id === "3") || tareaPersonasMock[3]; // Leonardo Ríos
const empEdson = tareaPersonasMock.find((p) => p.id === "4") || tareaPersonasMock[4]; // Edson Cahuana
const empHector = tareaPersonasMock.find((p) => p.id === "5") || tareaPersonasMock[5]; // Hector Palacios

// 3. LAS TAREAS FALSAS: Conectadas a nuestra base de datos simulada
export const tareasMock: Tarea[] = [
  {
    id: "TAR-1024",
    titulo: "Revisar facturación semanal",
    descripcion: "Validar comprobantes vencidos, registrar observaciones y preparar resumen para administración.",
    categoria: "Administración",
    prioridad: "Alta",
    estado: "Pendiente",
    progreso: 15,
    asignadoA: empLeonardo, // Asignado a Leonardo
    asignadoPor: admin, // Asignado por Carlos Espinoza
    supervisor: supervisorSlamin, // Revisa Luis Martínez
    fechaCreacion: "2026-05-21",
    fechaVencimiento: "2026-06-05",
    etiquetas: ["facturación", "control"],
    entregableEsperado: "Reporte PDF con incidencias y comprobantes revisados.",
    evidencias: [],
    actividad: [
      {
        id: "act-1024-1",
        autor: admin.nombre,
        rol: "admin",
        tipo: "creada",
        mensaje: `Tarea creada y asignada a ${empLeonardo.nombre}.`,
        fecha: "2026-05-21 09:20",
      },
    ],
  },
  {
    id: "TAR-1025",
    titulo: "Actualizar matriz de calidad",
    descripcion: "Completar la matriz de auditoría con los resultados de llamadas de la campaña activa.",
    categoria: "Calidad",
    prioridad: "Media",
    estado: "En Progreso",
    progreso: 58,
    asignadoA: empEdson, // Asignado a Edson
    asignadoPor: admin,
    supervisor: supervisorComun,
    fechaCreacion: "2026-05-20",
    fechaVencimiento: "2026-06-10",
    etiquetas: ["calidad", "auditoría"],
    entregableEsperado: "Archivo Excel actualizado y comentario de cierre.",
    comentarioRevision: "Priorizar observaciones críticas antes del viernes.",
    evidencias: [],
    actividad: [
      {
        id: "act-1025-1",
        autor: admin.nombre,
        rol: "admin",
        tipo: "creada",
        mensaje: "Tarea creada para seguimiento de calidad.",
        fecha: "2026-05-20 11:10",
      },
      {
        id: "act-1025-2",
        autor: empEdson.nombre,
        rol: "empleado",
        tipo: "iniciada",
        mensaje: "La tarea fue tomada por el empleado.",
        fecha: "2026-05-22 08:45",
      },
    ],
  },
  {
    id: "TAR-1026",
    titulo: "Publicar checklist operativo",
    descripcion: "Enviar la versión final del checklist del turno tarde y adjuntar evidencia de difusión.",
    categoria: "Operaciones",
    prioridad: "Crítica",
    estado: "En Revisión",
    progreso: 92,
    asignadoA: supervisorSlamin, // Asignado directo al Supervisor Luis
    asignadoPor: admin,
    supervisor: admin,
    fechaCreacion: "2026-05-18",
    fechaVencimiento: "2026-05-27",
    entregadoEn: "2026-05-26 17:40",
    etiquetas: ["operación", "difusión"],
    entregableEsperado: "Checklist final y captura de publicación.",
    comentarioEntrega: "Checklist difundido en el canal operativo y validado con jefatura de turno.",
    evidencias: [
      {
        id: "ev-1026-1",
        nombre: "Checklist_Turno_Tarde.pdf",
        tipo: "application/pdf",
        peso: "980 KB",
        subidoEn: "2026-05-26 17:40",
      },
    ],
    actividad: [
      {
        id: "act-1026-1",
        autor: admin.nombre,
        rol: "admin",
        tipo: "creada",
        mensaje: "Tarea crítica asignada a supervisión de operaciones.",
        fecha: "2026-05-18 10:00",
      },
      {
        id: "act-1026-2",
        autor: supervisorSlamin.nombre,
        rol: "supervisor",
        tipo: "enviada",
        mensaje: "Entrega enviada para revisión.",
        fecha: "2026-05-26 17:40",
      },
    ],
  },
  {
    id: "TAR-1027",
    titulo: "Corregir base de empleados",
    descripcion: "Ajustar registros duplicados y reenviar la base corregida a RRHH.",
    categoria: "RRHH",
    prioridad: "Alta",
    estado: "Devuelta",
    progreso: 70,
    asignadoA: empHector, // Asignado a Hector
    asignadoPor: admin,
    supervisor: supervisorComun, // Revisa Carlos Ruiz
    fechaCreacion: "2026-05-17",
    fechaVencimiento: "2026-05-28",
    etiquetas: ["rrhh", "datos"],
    entregableEsperado: "Base depurada en Excel con cambios marcados.",
    comentarioEntrega: "Se adjunta base con correcciones iniciales.",
    comentarioRevision: "Faltan validar dos DNI duplicados antes de aprobar.",
    evidencias: [
      {
        id: "ev-1027-1",
        nombre: "Base_Empleados_v2.xlsx",
        tipo: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        peso: "1.8 MB",
        subidoEn: "2026-05-24 15:15",
      },
    ],
    actividad: [
      {
        id: "act-1027-1",
        autor: admin.nombre,
        rol: "admin",
        tipo: "creada",
        mensaje: "Tarea creada para depuración de base.",
        fecha: "2026-05-17 12:00",
      },
      {
        id: "act-1027-2",
        autor: supervisorComun.nombre,
        rol: "supervisor",
        tipo: "devuelta",
        mensaje: "Tarea devuelta por datos faltantes.",
        fecha: "2026-05-25 09:30",
      },
    ],
  },
  {
    id: "TAR-1028",
    titulo: "Preparar reporte comercial",
    descripcion: "Consolidar métricas de llamadas efectivas y oportunidades por asesor.",
    categoria: "Comercial",
    prioridad: "Baja",
    estado: "Completada",
    progreso: 100,
    asignadoA: empLeonardo, // Asignado a Leonardo nuevamente
    asignadoPor: admin,
    supervisor: supervisorSlamin,
    fechaCreacion: "2026-05-12",
    fechaVencimiento: "2026-05-22",
    entregadoEn: "2026-05-21 16:10",
    aprobadoEn: "2026-05-22 09:05",
    etiquetas: ["comercial", "reporte"],
    entregableEsperado: "Resumen PDF y hoja de cálculo consolidada.",
    comentarioEntrega: "Reporte consolidado con métricas por asesor.",
    comentarioRevision: "Aprobado. Datos consistentes con dashboard comercial.",
    evidencias: [
      {
        id: "ev-1028-1",
        nombre: "Reporte_Comercial_Mayo.pdf",
        tipo: "application/pdf",
        peso: "740 KB",
        subidoEn: "2026-05-21 16:10",
      },
    ],
    actividad: [
      {
        id: "act-1028-1",
        autor: admin.nombre,
        rol: "admin",
        tipo: "creada",
        mensaje: "Tarea creada para cierre comercial.",
        fecha: "2026-05-12 08:20",
      },
      {
        id: "act-1028-2",
        autor: supervisorSlamin.nombre,
        rol: "supervisor",
        tipo: "aprobada",
        mensaje: "Entrega aprobada por supervisión.",
        fecha: "2026-05-22 09:05",
      },
    ],
  },
];