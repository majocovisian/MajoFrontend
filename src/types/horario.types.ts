export interface HorarioDia {
  id?: string;
  dia_semana: number;
  es_laborable: boolean;
  hora_entrada?: string | null;
  hora_salida?: string | null;
}

export interface Horario {
  id: string;
  nombre: string;
  hora_entrada: string;
  hora_salida: string;
  estado: string;
  horario_dias: HorarioDia[];
}
