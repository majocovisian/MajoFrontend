export type VentaEstadoCatalogo = {
  id: number;
  nombre: string;
  color: string;
};

export type Venta = {
  id: number;
  dni: string | null;
  cliente: string | null;
  numero: string;
  fibra: string | null;
  operador: string | null;
  fechaPlanificacion: Date | null;
  fechaTexto: string | null;
  archivo: string | null;
  asignadoEn: Date;
  actualizadoEn: number;
  idAsesor: number;
  asesor: string;
  estado: VentaEstadoCatalogo | null;
  enviado: boolean;
  seguimiento: VentaEstadoCatalogo | null;
  ultimoComentario: string | null;
  totalComentarios: number;
};

export type VentaComentario = {
  id: number;
  autor: string;
  rol: string | null;
  fecha: string;
  texto: string;
  esSistema?: boolean;
  ip?: string | null;
};

export type VentaAsesor = {
  id: number;
  nombre: string;
  cargo: string | null;
  activo: boolean;
  totalClientes: number;
};
