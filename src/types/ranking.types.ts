export type TipoRanking = "asistencia" | "ventas";
export type PeriodoRanking = "semana" | "mes" | "trimestre";

export interface EntradaRanking {
  pos: number;
  empleadoId: number;
  nombre: string;
  valor: string; // "100%" o "$12,450"
  area: string;
  pct: number; // 0-100 para la barra de progreso
  avatar: string; // initials 2 letras
  tipoEmpleado: string;
  equipoId?: string;
  supervisorId?: number;
  cargo?: string;
  detalle?: string;
  avatarUrl?: string;
}

export interface MetricasRanking {
  promedioAsistencia: string;
  ventasTotales: number;
  metaMensual: number;
}
