// src/types/equipos.ts

export interface EmpleadoEquipo {
  id: number;
  codigo: string;
  name: string;
  status: "asignar" | "otro_equipo" | "designar";
  puesto: string;
  campania: string;
  supervisor: string;
  equipo?: string;
  highlight?: boolean;
}

export type TableDataBySupervisor = Record<string, EmpleadoEquipo[]>;

export interface MergeHistoryEntry {
  from: string;
  to: string;
  empIds: number[];
  empNames: string[];
}
