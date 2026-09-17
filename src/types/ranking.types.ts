export type TipoRanking = "asistencia" | "ventas";
export type PeriodoRanking = "semana" | "mes" | "trimestre";

export interface RankingUserDto {
  id?: number;
  name?: string;
  role?: string;
  department?: string;
  photo?: string | null;
}

export interface RankingAttendanceStatsDto {
  puntuales?: number;
  tardanzas?: number;
  faltas?: number;
  diasLaborables?: number;
  porcentajeAsistencia?: number;
  puntosTotal?: number;
}

export interface RankingAsistenciaDto {
  idEmpleado?: number;
  nombre?: string;
  cargo?: string;
  area?: string;
  foto?: string | null;
  user?: RankingUserDto;
  attendance?: {
    stats?: RankingAttendanceStatsDto;
  };
  totalPuntuales?: number;
  totalTardanzas?: number;
  totalFaltas?: number;
  diasLaborables?: number;
  porcentajeAsistencia?: number;
  puntosTotal?: number;
  puntosBaseMes?: number;
  bonusRachas?: number;
  rachaBadge?: "diamante" | "oro" | "plata" | null;
  rachaTexto?: string | null;
  detalle?: string;
}

export interface EntradaRanking {
  pos: number;
  empleadoId: number;
  nombre: string;
  cargo: string;
  area: string;
  puntuales: number;
  tardanzas: number;
  faltas: number;
  porcentajeAsistencia: number;
  diasLaborables: number;
  puntosTotal?: number;
  rachaBadge?: "diamante" | "oro" | "plata" | null;
  rachaTexto?: string | null;
  valor: string;
  pct: number;
  avatar: string;
  tipoEmpleado: string;
  equipoId?: string;
  supervisorId?: number;
  detalle?: string;
  avatarUrl?: string;
}

export interface MetricasRanking {
  promedioAsistencia: string;
  ventasTotales: number;
  metaMensual: number;
}
