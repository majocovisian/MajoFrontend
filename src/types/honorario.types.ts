export interface ReciboHonorarios {
  id: string;
  empleadoId: number;
  empleado: string;
  rol: string;
  area?: string;
  estado: "Subido" | "No subido" | "Reemplazado";
  mes: string;
  periodo: string;
  fileName: string | null;
  fileUrl: string | null;
  fileSize: string | null;
  fecha: string;
  hora?: string;
  reciboId: string | null;
  fotoPerfil?: string | null;
  subidoPor?: string | null;
}

export interface HonorarioPayload {
  id?: string;
  empleadoId?: number;
  empleadoNombre?: string;
  mes?: number;
  anio?: number;
  periodo?: string;
  estado?: string;
  mensaje?: string;
}

export interface MiEstadoHonorarios {
  mesActual: number;
  anioActual: number;
  mesNombre: string;
  puedeSubir: boolean;
  yaEnvio: boolean;
  recibo: {
    id: string;
    estado: string;
    nombreArchivo: string | null;
    fecha: string;
  } | null;
}

export interface MiReciboHistorial {
  id: string;
  mes: number;
  anio: number;
  mesNombre: string;
  periodo: string;
  estado: string;
  nombreArchivo: string | null;
  fecha: string;
}
