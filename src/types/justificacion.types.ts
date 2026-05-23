export interface Justificacion {
  id: string | number;
  empleado: string;
  codigo: string;
  tipo: string;
  estado: 'Aprobado' | 'Pendiente' | 'Desaprobado' | 'Rechazado';
  casos: number;
  fechas: string;
  casoDetalle: string;
  dept?: string;
  documento?: string;
}
