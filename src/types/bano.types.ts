// src/types/bano.types.ts
export type EstadoBano = "disponible" | "ocupado" | "mantenimiento";

export interface Bano {
  id: string;
  nombre: string;
  estado: EstadoBano;
  usuarioActual?: string | null;
  imagenUrl?: string | null;
  piso?: string;
  capacidad?: number;
  ultimaLimpieza?: string;
  proximaLimpieza?: string;
}

export type CreateBanoDto = {
  nombre: string;
  piso: string;
  url_imagen?: string | null;
};

export type UpdateBanoDto = Partial<{
  nombre: string;
  piso: string;
  url_imagen: string | null;
  estado: EstadoBano;
}>;
export interface BanoTurnoActivo {
  id: string;
  id_empleado: string;
  id_bano: string;
  hora_inicio: string;
  duracion: number;
}
