export interface EstadisticaFiltros {
  tipoEmpleado: string;
  cargo: string;
  area: string;
  empleado: string;
  anio: string;
  mes: string;
  dia: string;
  fechaDesde: string;
  fechaHasta: string;
}

export interface MetricCardData {
  t: string;
  v: string;
  i?: string;
}

export interface CalendarData {
  dia: number;
  tipo: string;
  valor: string;
  hoy?: boolean;
  [key: string]: string | number | boolean | undefined;
}
