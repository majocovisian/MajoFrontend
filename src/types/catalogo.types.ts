export type OptionItem = {
  id: number;
  name: string;
  description?: string;
  group?: string;
  activo?: boolean;
};

export type CatalogoKey =
  | "campanas"
  | "roles"
  | "tipo-empleado"
  | "nacionalidad"
  | "doc-identidad"
  | "banco"
  | "tarea-categoria"
  | "tipo-noticia";

export type CatalogosFormularios = Record<CatalogoKey, OptionItem[]>;

export interface CatalogoMeta {
  key: CatalogoKey;
  label: string;
  description: string;
  group: string;
}
