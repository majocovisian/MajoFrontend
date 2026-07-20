export type OptionItem = {
  id: number;
  name: string;
  description?: string;
  group?: string;
};

export type CatalogoKey = "campanas" | "roles";

export type CatalogosFormularios = Record<CatalogoKey, OptionItem[]>;

export interface CatalogoMeta {
  key: CatalogoKey;
  label: string;
  description: string;
  group: string;
}
