import { initialEmployeesData } from "@/mocks/empleados.mock";
import type { Empleado } from "@/types/empleado.types";
import type { Equipo, MiembroEquipoDetalle, SupervisorEquipo, TableDataBySupervisor } from "@/types/equipo.types";

export const CAMPANIAS = ["Vodafone", "Slamin", "Común"];

const equipoConfig: Record<string, Omit<Equipo, "supervisor" | "miembros">> = {
  "EQ-001": {
    id: "EQ-001",
    nombre: "Equipo Alfa",
    codigo: "ALFA-VD",
    campania: "Vodafone",
    estado: "Activo",
    objetivo: "Mantener conversión mensual por encima del 82%.",
    descripcion: "Equipo operativo enfocado en ventas consultivas, retención y seguimiento diario de leads.",
    turno: "Mañana",
    ubicacion: "Lima · Piso 3",
    fechaCreacion: "2026-01-12",
    productividad: 91,
    asistencia: 96,
  },
  "EQ-002": {
    id: "EQ-002",
    nombre: "Equipo Centinela",
    codigo: "CNT-SL",
    campania: "Slamin",
    estado: "Activo",
    objetivo: "Reducir tiempos de respuesta y sostener calidad sobre 90%.",
    descripcion: "Célula de alto volumen para campañas de atención y cierre rápido.",
    turno: "Tarde",
    ubicacion: "Lima · Piso 2",
    fechaCreacion: "2026-02-05",
    productividad: 84,
    asistencia: 93,
  },
  "EQ-003": {
    id: "EQ-003",
    nombre: "Equipo Prisma",
    codigo: "PRS-CM",
    campania: "Común",
    estado: "Reestructuración",
    objetivo: "Reorganizar roles y estabilizar cobertura de turnos.",
    descripcion: "Equipo mixto con asesores de soporte, ventas y seguimiento de casos especiales.",
    turno: "Mixto",
    ubicacion: "Remoto / Lima",
    fechaCreacion: "2026-03-18",
    productividad: 76,
    asistencia: 89,
  },
};

function fullName(employee: Empleado) {
  return `${employee.name} ${employee.apellidos ?? ""}`.trim();
}

function initials(employee: Empleado) {
  return `${employee.name[0] ?? ""}${employee.apellidos?.[0] ?? employee.name[1] ?? ""}`.toUpperCase();
}

function toSupervisor(employee: Empleado): SupervisorEquipo {
  return {
    id: `sup-${employee.id}`,
    nombre: fullName(employee),
    email: employee.email ?? "",
    telefono: employee.telefono ?? "",
    avatar: initials(employee),
  };
}

function toMember(employee: Empleado, index = 0): MiembroEquipoDetalle {
  return {
    id: employee.id,
    codigo: employee.codigoEmpleado ?? `MC-${String(employee.id).padStart(3, "0")}`,
    nombre: fullName(employee).toUpperCase(),
    puesto: employee.role,
    campania: employee.area,
    estado: employee.status === "Activo" ? (index % 6 === 0 ? "Capacitación" : "Activo") : "Ausente",
    productividad: Math.max(70, 92 - index * 3),
    fechaRegistro: employee.fechaIngreso ?? "2026-05-28",
  };
}

const employees = initialEmployeesData.filter((employee) => employee.type === "Empleado");
const supervisors = initialEmployeesData.filter((employee) => employee.type === "Supervisor");

export const supervisoresEquipoMock: SupervisorEquipo[] = supervisors.map(toSupervisor);

export const equiposMock: Equipo[] = Object.values(equipoConfig).map((config) => {
  const supervisorEmployee = supervisors.find((employee) => employee.equipoId === config.id) ?? supervisors[0];
  const members = employees.filter((employee) => employee.equipoId === config.id).map(toMember);

  return {
    ...config,
    supervisor: toSupervisor(supervisorEmployee),
    miembros: members,
  };
});

export const tableDataBySupervisor: TableDataBySupervisor = equiposMock.reduce<TableDataBySupervisor>((acc, equipo) => {
  const supervisorFirstName = equipo.supervisor.nombre.split(" ")[0];
  acc[supervisorFirstName] = equipo.miembros.map((member, index) => ({
    id: member.id,
    codigo: member.codigo,
    name: member.nombre,
    status: index % 3 === 0 ? "asignar" : index % 3 === 1 ? "otro_equipo" : "designar",
    puesto: member.puesto,
    campania: member.campania,
    supervisor: supervisorFirstName,
    equipo: equipo.nombre,
  }));
  return acc;
}, {});

export const mockSupervisores = Object.keys(tableDataBySupervisor);

export const empleadosEquipoPool: MiembroEquipoDetalle[] = employees.map((employee, index) => toMember(employee, index));
