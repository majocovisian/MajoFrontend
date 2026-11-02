export interface StatsPracticante {
  periodo: string;
  cards: {
    asistencias: number;
    faltas: number;
    ausencias?: number;
    horasLaboradasMin: number;
    horasDebidasMin: number;
    justificaciones: number;
    excesoBanoMin: number;
    horasDeMasMin: number;
  };
  calendario: {
    fecha: string;
    estado: string;
    minutos: number;
    entrada: string | null;
    inicioBreak: string | null;
    finBreak: string | null;
    inicioAlmuerzo: string | null;
    finAlmuerzo: string | null;
    salida: string | null;
    tiempoBanoSeg: number;
  }[];
}

export interface EstadoPracticante {
  sesionAbierta: boolean;
  diaFinalizado: boolean;
  pausaActiva: "break" | "almuerzo" | "bano" | "tiempo" | null;
  pausaInicio: string | null;
  breakUsado: boolean;
  almuerzoUsado: boolean;
  minutosHoy: number;
  minutosSemana: number;
  debidasSemana: number;
  minutosMes: number;
  debidasMes: number;
  extrasMes: number;
  banoUsadoSeg: number;
}
