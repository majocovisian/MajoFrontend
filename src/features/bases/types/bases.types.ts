export type RegistroBase = {
  fila: number;
  dni: string;
  nombre: string;
  numero: string;
  fibra: string;
  fecha: Date | null;
  fechaTexto: string;
  operador: string;
  estado: string | null;
  observaciones: string;
  archivo: string;
};

export type BaseCargada = {
  archivos: string[];
  registros: RegistroBase[];
};

export type ProgresoCarga = {
  nombreArchivo: string;
  extension: string;
  leidos: number;
  total: number;
  fase: "leyendo" | "verificando";
};

export type AsesorBase = {
  id: number;
  nombre: string;
  cargo: string;
};

export type EstadoBase = {
  id: number;
  nombre: string;
  clave: string | null;
  color: string;
  orden: number;
};
