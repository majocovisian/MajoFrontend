export type OptionItem = {
  id: number;
  name: string;
  description?: string;
  group?: string;
};

export type CatalogoKey =
  | "cargosColaborador"
  | "cargosPracticante"
  | "cargosSupervisor"
  | "horarios"
  | "areas"
  | "paises"
  | "ciudades"
  | "bancos"
  | "tiposDocumento"
  | "afp"
  | "eps"
  | "modalidades"
  | "estadosEmpleado";

export type CatalogosFormularios = Record<CatalogoKey, OptionItem[]>;

export interface CatalogoMeta {
  key: CatalogoKey;
  label: string;
  description: string;
  group: string;
}
