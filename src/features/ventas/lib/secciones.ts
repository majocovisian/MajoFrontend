import type { Seccion, TipoPlantilla } from "../services/tablasService";

export const seccionesDe = (tipo: TipoPlantilla): Seccion[] => (tipo === "vodafone" ? ["base", "canceladas"] : ["general"]);
