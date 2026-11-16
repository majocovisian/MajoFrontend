export type Venta = {
  id: number;
  dni: string;
  cliente: string;
  asesor: string;
  telefonoAsesor: string;
  estado: string | null;
  ultimoComentario: string;
  totalComentarios: number;
};

export type VentaComentario = {
  id: number;
  autor: string;
  rol: string;
  fecha: string;
  texto: string;
  esSistema?: boolean;
};

export type VentaAsesor = {
  id: number;
  nombre: string;
  totalClientes: number;
};
