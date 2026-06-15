export type EstadoBano = "ocupado" | "desocupado" | "mantenimiento";

export interface Bano {
  id: string;
  nombre: string;
  estado: EstadoBano;
  usuarioActual: string | null; // Nombre del empleado que lo ocupa
  imagenUrl: string;
  piso?: number;
  capacidad?: number;
  ultimaLimpieza?: string;
  proximaLimpieza?: string;
}

export interface BanoUpdate {
  estado?: EstadoBano;
  usuarioActual?: string | null;
}

export type CreateBanoDto = Omit<Bano, "id" | "usuarioActual" | "estado"> & {
  estado?: EstadoBano;
};

export type UpdateBanoDto = Partial<BanoUpdate>;
