// src/types/catalogo.types.ts

export type OptionItem = {
  id: number;
  name: string;
  description?: string;
  group?: string;
};

// ✅ Agregamos las claves de los nuevos catálogos
export type CatalogoKey =
  | "campanas"
  | "roles"
  | "tipo-empleado"
  | "nacionalidad"
  | "doc-identidad"
  | "banco"
  | "tarea-categoria"
  | "tipo-noticia";

// Ahora soporta todos los catálogos definidos en CatalogoKey
export type CatalogosFormularios = Record<CatalogoKey, OptionItem[]>;

export interface CatalogoMeta {
  key: CatalogoKey; // ✅ Tipado estricto: no permite keys inventadas
  label: string;
  description: string;
  group: string;
}
