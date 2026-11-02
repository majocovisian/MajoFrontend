export interface Feriado {
  id: string;
  fecha: string;
  fecha_fin: string | null;
  nombre: string;
  descripcion?: string | null;
  tipo: string;
  aplica_todos: boolean;
  id_empleado: string | null;
  es_laborable: boolean;
  es_medio_dia: boolean;
  hora_limite: string | null;
  horas_extras_aplica: boolean;
  horas_extras_tipo: string;
  requiere_autorizacion: boolean;
  usuario?: { usuario_detalle?: { nombres: string; apellidos: string } } | null;
}
