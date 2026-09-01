import type { Bano } from "@/types/bano.types";

export const banosMock: Bano[] = [
  {
    id: "bano-1",
    nombre: "Baño 1",
    piso: "Piso 1",
    estado: "disponible",
    url_imagen: null,
    ocupado_por: null,
    creado_en: new Date().toISOString(),
    actualizado_en: new Date().toISOString(),
  },
  {
    id: "bano-2",
    nombre: "Baño 2",
    piso: "Piso 1",
    estado: "disponible",
    url_imagen: null,
    ocupado_por: null,
    creado_en: new Date().toISOString(),
    actualizado_en: new Date().toISOString(),
  },
  {
    id: "bano-3",
    nombre: "Baño 3",
    piso: "Piso 2",
    estado: "disponible",
    url_imagen: null,
    ocupado_por: null,
    creado_en: new Date().toISOString(),
    actualizado_en: new Date().toISOString(),
  },
  {
    id: "bano-4",
    nombre: "Baño 4",
    piso: "Piso 2",
    estado: "disponible",
    url_imagen: null,
    ocupado_por: null,
    creado_en: new Date().toISOString(),
    actualizado_en: new Date().toISOString(),
  },
];
