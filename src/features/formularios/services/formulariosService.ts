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
];

export const formulariosService = {
  getCatalogosMeta: () => CATALOGOS_META,

  // ✅ El interceptor YA devuelve .data, así que retornamos directo
  getCampanas: async () => {
    try {
      const data = await api.get("/campanas"); // ← data YA ES EL ARRAY
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error("Error fetching campanas:", error);
      return [];
    }
  },

  getRoles: async () => {
    try {
      const data = await api.get("/usuarios/roles");
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error("Error fetching roles:", error);
      return [];
    }
  },

  // ✅ POST/PUT: Mapear 'name' -> 'nombre'. El interceptor devuelve el objeto creado directo
  createCatalogoItem: async (
    endpoint: string,
    data: { name: string },
  ): Promise<OptionItem> => {
    const payload = { nombre: data.name };
    // 'as unknown as OptionItem' fuerza el tipo correcto respetando el interceptor
    return (await api.post(endpoint, payload)) as unknown as OptionItem;
  },

  updateCatalogoItem: async (
    endpoint: string,
    data: { name: string },
  ): Promise<OptionItem> => {
    const payload = { nombre: data.name };
    return (await api.put(endpoint, payload)) as unknown as OptionItem;
  },

  deleteCatalogoItem: async (endpoint: string) => {
    await api.delete(endpoint);
  },
};
