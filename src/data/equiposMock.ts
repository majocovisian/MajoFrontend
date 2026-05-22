// src/data/equiposMock.ts
import { TableDataBySupervisor } from "@/types/equipos";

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
