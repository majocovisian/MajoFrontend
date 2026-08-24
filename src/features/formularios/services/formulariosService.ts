import api from "@/lib/api";
import type { CatalogoMeta, OptionItem } from "@/types/catalogo.types";

export const CATALOGOS_META: CatalogoMeta[] = [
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
    description: "Clasificación contractual",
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

  getCatalogo: async (endpoint: string) => {
    // El interceptor de axios (lib/api.ts) ya devuelve response.data directamente
    const data = await api.get(endpoint);
    return data || [];
  },

  createCatalogoItem: async (endpoint: string, data: { name: string }) => {
    const created = await api.post(endpoint, { nombre: data.name });
    return created as unknown as OptionItem;
  },

  updateCatalogoItem: async (
    endpoint: string,
    id: string,
    data: { name: string },
  ) => {
    const updated = await api.put(`${endpoint}/${id}`, { nombre: data.name });
    return updated as unknown as OptionItem;
  },

  deleteCatalogoItem: async (endpoint: string, id: string) => {
    await formulariosService.setActivoCatalogoItem(endpoint, id, false);
  },

  reactivarCatalogoItem: async (endpoint: string, id: string) => {
    await formulariosService.setActivoCatalogoItem(endpoint, id, true);
  },

  setActivoCatalogoItem: async (
    endpoint: string,
    id: string,
    activo: boolean,
  ) => {
    await api.put(`${endpoint}/${id}`, { activo });
  },
};
