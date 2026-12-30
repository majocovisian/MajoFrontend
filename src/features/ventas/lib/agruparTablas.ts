import type { GrupoTablas } from "../components/SelectorTablas";
import type { TablaVentas } from "../services/tablasService";
import { esTablaGeneral } from "./columnas";

export function agruparTablas(tablas: TablaVentas[], idUsuario: number): GrupoTablas[] {
  return [
    { titulo: "Mis tablas", tablas: tablas.filter((t) => t.responsable?.id === idUsuario) },
    { titulo: "Generales", tablas: tablas.filter((t) => !t.responsable) },
  ];
}

const abierto = (nivel?: string) => Boolean(nivel) && nivel !== "ninguno";

export const puedeAbrirTabla = (t: TablaVentas) => abierto(t.tipo === "vodafone" ? t.accesos.canceladas : t.accesos.general);

export const puedeAbrirBase = (t: TablaVentas) => t.tipo === "vodafone" && abierto(t.accesos.base);

export const compartidasCon = (tablas: TablaVentas[], idUsuario: number, soloGenerales = false) =>
  tablas.filter((t) => {
    if (esTablaGeneral(t.tipo, t.responsable)) return puedeAbrirTabla(t);
    return !soloGenerales && t.responsable && t.responsable.id !== idUsuario && (puedeAbrirTabla(t) || puedeAbrirBase(t));
  });
