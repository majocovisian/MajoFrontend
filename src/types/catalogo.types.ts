export type OptionItem = {
  id: number;
  name: string;
  description?: string;
  group?: string;
  activo?: boolean;
  parentId?: number;
};

export type CatalogoKey =
  | "campanas"
  | "roles"
  | "tipo-empleado"
  | "nacionalidad"
  | "doc-identidad"
  | "banco"
  | "tarea-categoria"
  | "tipo-noticia"
  | "distrito"
  | "instituto"
  | "carrera"
  | "ciclo"
  | "planta"
  | "venta-tipo-cliente"
  | "venta-tipo-documento"
  | "venta-entidad-bancaria"
  | "venta-provincia";

export type CatalogosFormularios = Record<CatalogoKey, OptionItem[]>;

export interface CatalogoMeta {
  key: CatalogoKey;
  label: string;
  description: string;
  group: string;
}

export interface BackendCatalogoItem {
  id: string | number;
  nombre: string;
  descripcion?: string | null;
  activo?: boolean;
  id_instituto?: string | number | null;
}

export type FiltroEstado = "activos" | "inactivos" | "todos";
