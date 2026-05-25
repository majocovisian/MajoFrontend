export interface Tarea {
  id: string | number;
  titulo: string;
  descripcion?: string;
  asignadoA: string;
  asignadoPor: string;
  estado: 'Pendiente' | 'En Progreso' | 'Completada' | 'Cancelada';
  fechaVencimiento: string;
  prioridad: 'Baja' | 'Media' | 'Alta';
  fechaCreacion: string;
}
