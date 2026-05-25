export type TipoRanking = "asistencia" | "ventas";
export type PeriodoRanking = "semana" | "mes" | "trimestre";

export interface EntradaRanking {
  pos: number;
  nombre: string;
  valor: string; // "100%" o "$12,450"
  area: string;
  pct: number; // 0-100 para la barra de progreso
  avatar: string; // initials 2 letras
  supervisorId?: number;
}

export interface MetricasRanking {
  promedioAsistencia: string;
  ventasTotales: string;
  metaMensual: number;
}
