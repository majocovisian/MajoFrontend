// src/features/formularios/services/formulariosService.ts
import api from "@/lib/api";
import type { CatalogoMeta, OptionItem } from "@/types/catalogo.types";

const CATALOGOS_META: CatalogoMeta[] = [
  {
    key: "campanas",
    label: "Campañas",
    description: "Gestión de campañas comerciales activas",
    group: "Operativo",
  },
  {
    key: "roles",
    label: "Roles",
    description: "Roles y permisos del sistema RRHH",
    group: "Seguridad",
  },
  {
    key: "tipo-empleado",
    label: "Tipo Empleado",
    description: "Clasificación contractual (Planilla, Locador, etc.)",
    group: "RRHH",
  },
  {
    key: "nacionalidad",
    label: "Nacionalidad",
    description: "Países y códigos ISO",
    group: "RRHH",
  },
  {
    key: "doc-identidad",
    label: "Doc. Identidad",
    description: "DNI, CE, Pasaporte, RUC",
    group: "RRHH",
  },
  {
    key: "banco",
    label: "Bancos",
    description: "Entidades bancarias para nómina",
    group: "Financiero",
  },
  {
    key: "tarea-categoria",
    label: "Cat. Tareas",
    description: "Tipos de tareas operativas",
    group: "Operativo",
  },
  {
    key: "tipo-noticia",
    label: "Tipo Noticia",
    description: "Clasificación de anuncios internos",
    group: "Comunicación",
  },
];

export const formulariosService = {
  getCatalogosMeta: () => CATALOGOS_META,

  getCampanas: async () => {
    try {
      return await api.get("/campanas");
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  getRoles: async () => {
    try {
      return await api.get("/roles");
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  getTipoEmpleado: async () => {
    try {
      return await api.get("/catalogos/tipo-empleado");
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  getNacionalidad: async () => {
    try {
      return await api.get("/catalogos/nacionalidad");
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  getDocIdentidad: async () => {
    try {
      return await api.get("/catalogos/doc-identidad");
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  getBanco: async () => {
    try {
      return await api.get("/catalogos/banco");
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  getTareaCategoria: async () => {
    try {
      return await api.get("/catalogos/tarea-categoria");
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  getTipoNoticia: async () => {
    try {
      return await api.get("/catalogos/tipo-noticia");
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  createCatalogoItem: async (
    endpoint: string,
    data: { name: string; extra?: any },
  ): Promise<OptionItem> => {
    const payload: any = { nombre: data.name };

    if (data.extra) Object.assign(payload, data.extra);

    return (await api.post(endpoint, payload)) as unknown as OptionItem;
  },

  updateCatalogoItem: async (
    endpoint: string,
    id: string,
    data: { name: string; extra?: any },
  ): Promise<OptionItem> => {
    const payload: any = { nombre: data.name };
    if (data.extra) Object.assign(payload, data.extra);

    return (await api.put(
      `${endpoint}/${id}`,
      payload,
    )) as unknown as OptionItem;
  },

  deleteCatalogoItem: async (endpoint: string, id: string) => {
    await api.delete(`${endpoint}/${id}`);
  },
};
