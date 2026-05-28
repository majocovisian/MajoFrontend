import type { Equipo, MiembroEquipoDetalle, SupervisorEquipo, TableDataBySupervisor } from "@/types/equipo.types";

export const CAMPANIAS = ["Vodafone", "Slamin", "Común"];

export const tableDataBySupervisor: TableDataBySupervisor = {
  "Keneth": [
    { id: 1, codigo: "MC-001", name: "AARON SANCHEZ PINEDA", status: "asignar", puesto: "Asesor", campania: "Vodafone", supervisor: "Keneth" },
    { id: 2, codigo: "MC-002", name: "ANDRE FABRIZZIO LLERENA DELGADO", status: "otro_equipo", puesto: "Vendedor", campania: "Slamin", supervisor: "Keneth" },
    { id: 3, codigo: "MC-003", name: "ANDREINA ALESSANDRA RIVADENEYRA QUISPE", status: "designar", puesto: "Cerrador", campania: "Común", supervisor: "Keneth" },
    { id: 4, codigo: "MC-004", name: "ARIANA VALENTINA HUACCHA MELGAREJO", status: "asignar", puesto: "Soporte", campania: "Vodafone", supervisor: "Keneth" },
  ],
  "Luis": [
    { id: 5, codigo: "MC-005", name: "CARMEN LILIANA BARRERA QUINTERO", status: "asignar", puesto: "Fidelización", campania: "Slamin", supervisor: "Luis" },
    { id: 6, codigo: "MC-006", name: "JUAN PÉREZ GARCÍA", status: "otro_equipo", puesto: "Asesor", campania: "Vodafone", supervisor: "Luis" },
    { id: 7, codigo: "MC-007", name: "MARÍA GONZÁLEZ LÓPEZ", status: "designar", puesto: "Vendedor", campania: "Común", supervisor: "Luis" },
    { id: 8, codigo: "MC-008", name: "ROBERTO CARLOS MENDOZA RÍOS", status: "asignar", puesto: "Cerrador", campania: "Slamin", supervisor: "Luis" },
  ],
  "Carlos": [
    { id: 9, codigo: "MC-009", name: "CARLOS RUIZ ZAFÓN", status: "asignar", puesto: "Cerrador", campania: "Slamin", supervisor: "Carlos" },
    { id: 10, codigo: "MC-010", name: "DIANA PATRICIA FLORES VEGA", status: "otro_equipo", puesto: "Asesor", campania: "Vodafone", supervisor: "Carlos" },
    { id: 11, codigo: "MC-011", name: "FERNANDO JOSÉ CASTILLO LUNA", status: "designar", puesto: "Vendedor", campania: "Común", supervisor: "Carlos" },
    { id: 12, codigo: "MC-012", name: "GABRIELA TORRES MEDINA", status: "asignar", puesto: "Soporte", campania: "Slamin", supervisor: "Carlos" },
  ]
};

export const mockSupervisores = Object.keys(tableDataBySupervisor);

export const empleadosEquipoPool: MiembroEquipoDetalle[] = Object.values(tableDataBySupervisor)
  .flat()
  .map<MiembroEquipoDetalle>((emp, index) => ({
    id: emp.id,
    codigo: emp.codigo,
    nombre: emp.name,
    puesto: emp.puesto,
    campania: emp.campania,
    estado: "Activo" as const,
    productividad: 82,
    fechaRegistro: `2026-04-${String(index + 3).padStart(2, "0")}`,
  }))
  .concat([
    {
      id: 13,
      codigo: "MC-013",
      nombre: "LUCIA FERNANDA ROJAS SALCEDO",
      puesto: "Asesora",
      campania: "Vodafone",
      estado: "Activo" as const,
      productividad: 78,
      fechaRegistro: "2026-05-28",
    },
    {
      id: 14,
      codigo: "MC-014",
      nombre: "MIGUEL ANGEL VALDIVIA TORRES",
      puesto: "Vendedor",
      campania: "Slamin",
      estado: "Capacitación" as const,
      productividad: 71,
      fechaRegistro: "2026-05-27",
    },
    {
      id: 15,
      codigo: "MC-015",
      nombre: "PAOLA ESTEFANIA MEDINA CASTRO",
      puesto: "Soporte",
      campania: "Común",
      estado: "Activo" as const,
      productividad: 80,
      fechaRegistro: "2026-05-26",
    },
    {
      id: 16,
      codigo: "MC-016",
      nombre: "RENATO ADRIAN PAREDES LEON",
      puesto: "Cerrador",
      campania: "Vodafone",
      estado: "Activo" as const,
      productividad: 83,
      fechaRegistro: "2026-05-25",
    },
  ]);

export const supervisoresEquipoMock: SupervisorEquipo[] = [
  {
    id: "sup-keneth",
    nombre: "Keneth David",
    email: "keneth@majo.pe",
    telefono: "+51 900 111 222",
    avatar: "KD",
  },
  {
    id: "sup-luis",
    nombre: "Luis Sosa",
    email: "luis.sosa@majo.pe",
    telefono: "+51 900 333 444",
    avatar: "LS",
  },
  {
    id: "sup-carlos",
    nombre: "Carlos Ruiz",
    email: "carlos.ruiz@majo.pe",
    telefono: "+51 900 555 666",
    avatar: "CR",
  },
];

const [keneth, luis, carlos] = supervisoresEquipoMock;

export const equiposMock: Equipo[] = [
  {
    id: "EQ-001",
    nombre: "Equipo Alfa",
    codigo: "ALFA-VD",
    campania: "Vodafone",
    estado: "Activo",
    supervisor: keneth,
    objetivo: "Mantener conversión mensual por encima del 82%.",
    descripcion: "Equipo operativo enfocado en ventas consultivas, retención y seguimiento diario de leads.",
    turno: "Mañana",
    ubicacion: "Lima · Piso 3",
    fechaCreacion: "2026-01-12",
    productividad: 91,
    asistencia: 96,
    miembros: tableDataBySupervisor.Keneth.map((emp, index) => ({
      id: emp.id,
      codigo: emp.codigo,
      nombre: emp.name,
      puesto: emp.puesto,
      campania: emp.campania,
      estado: index === 2 ? "Capacitación" : "Activo",
      productividad: 88 + index * 2,
      fechaRegistro: `2026-04-${String(index + 3).padStart(2, "0")}`,
    })),
  },
  {
    id: "EQ-002",
    nombre: "Equipo Centinela",
    codigo: "CNT-SL",
    campania: "Slamin",
    estado: "Activo",
    supervisor: luis,
    objetivo: "Reducir tiempos de respuesta y sostener calidad sobre 90%.",
    descripcion: "Célula de alto volumen para campañas de atención y cierre rápido.",
    turno: "Tarde",
    ubicacion: "Lima · Piso 2",
    fechaCreacion: "2026-02-05",
    productividad: 84,
    asistencia: 93,
    miembros: tableDataBySupervisor.Luis.map((emp, index) => ({
      id: emp.id,
      codigo: emp.codigo,
      nombre: emp.name,
      puesto: emp.puesto,
      campania: emp.campania,
      estado: index === 1 ? "Ausente" : "Activo",
      productividad: 79 + index * 4,
      fechaRegistro: `2026-04-${String(index + 7).padStart(2, "0")}`,
    })),
  },
  {
    id: "EQ-003",
    nombre: "Equipo Prisma",
    codigo: "PRS-CM",
    campania: "Común",
    estado: "Reestructuración",
    supervisor: carlos,
    objetivo: "Reorganizar roles y estabilizar cobertura de turnos.",
    descripcion: "Equipo mixto con asesores de soporte, ventas y seguimiento de casos especiales.",
    turno: "Mixto",
    ubicacion: "Remoto / Lima",
    fechaCreacion: "2026-03-18",
    productividad: 76,
    asistencia: 89,
    miembros: tableDataBySupervisor.Carlos.map((emp, index) => ({
      id: emp.id,
      codigo: emp.codigo,
      nombre: emp.name,
      puesto: emp.puesto,
      campania: emp.campania,
      estado: index === 0 ? "Capacitación" : "Activo",
      productividad: 74 + index * 5,
      fechaRegistro: `2026-04-${String(index + 11).padStart(2, "0")}`,
    })),
  },
];
