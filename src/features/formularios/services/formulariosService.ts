import api from "@/lib/api";
import type { CatalogoMeta, OptionItem } from "@/types/catalogo.types";

export const CATALOGOS_META: CatalogoMeta[] = [
  { key: "campanas", label: "Campañas", description: "Gestión de campañas comerciales activas", group: "Operativo" },
  { key: "roles", label: "Roles", description: "Roles y permisos del sistema RRHH", group: "Seguridad" },
  { key: "tipo-empleado", label: "Tipo Empleado", description: "Clasificación contractual", group: "RRHH" },
  { key: "nacionalidad", label: "Nacionalidad", description: "Países y códigos ISO", group: "RRHH" },
  { key: "doc-identidad", label: "Doc. Identidad", description: "DNI, CE, Pasaporte, RUC", group: "RRHH" },
  { key: "banco", label: "Bancos", description: "Entidades bancarias para nómina", group: "Financiero" },
  { key: "tarea-categoria", label: "Cat. Tareas", description: "Tipos de tareas operativas", group: "Operativo" },
  { key: "tipo-noticia", label: "Tipo Noticia", description: "Clasificación de anuncios internos", group: "Comunicación" },
  { key: "distrito", label: "Distritos", description: "Distritos disponibles para domicilio del empleado", group: "RRHH" },
  { key: "instituto", label: "Institutos", description: "Institutos y universidades para practicantes", group: "Prácticas" },
  { key: "carrera", label: "Carreras", description: "Carreras asociadas a cada instituto", group: "Prácticas" },
  { key: "planta", label: "Plantas", description: "Plantas/pisos disponibles al crear y editar baños", group: "Operativo" },
  { key: "ciclo", label: "Ciclos", description: "Ciclos académicos para practicantes", group: "Prácticas" },
];

// ✅✅ Helper centralizado: extrae el body útil sin importar el formato de Axios
const extraer = <T = any>(raw: any): T => {
  if (raw == null) return [] as T;
  // Caso 1: Respuesta completa de Axios { data: ..., status, headers }
  if (raw && typeof raw === "object" && "data" in raw && "status" in raw) {
    return raw.data as T;
  }
  // Caso 2: Body envuelto { data: [...] }
  if (raw && typeof raw === "object" && "data" in raw && !Array.isArray(raw.data)) {
    return raw.data as T;
  }
  // Caso 3: Ya es el body directo
  return raw as T;
};

export const formulariosService = {
  getCatalogosMeta: () => CATALOGOS_META,

  // ✅✅ GET de catálogo: devuelve SIEMPRE un array
  getCatalogo: async (endpoint: string): Promise<any[]> => {
    try {
      const raw = await api.get(endpoint);
      const body = extraer<any>(raw);
      return Array.isArray(body) ? body : [];
    } catch (err) {
      console.error(`[formulariosService.getCatalogo] ${endpoint}:`, err);
      return [];
    }
  },

  // ✅✅ POST: devuelve el item creado normalizado
  createCatalogoItem: async (
    endpoint: string,
    data: { name: string; parentId?: number },
  ): Promise<OptionItem> => {
    const body: Record<string, unknown> = { nombre: data.name };
    if (data.parentId !== undefined) body.id_instituto = data.parentId;
    const raw = await api.post(endpoint, body);
    return extraer<OptionItem>(raw);
  },

  // ✅✅ PUT: devuelve el item actualizado normalizado
  updateCatalogoItem: async (
    endpoint: string,
    id: string,
    data: { name: string; parentId?: number },
  ): Promise<OptionItem> => {
    const body: Record<string, unknown> = { nombre: data.name };
    if (data.parentId !== undefined) body.id_instituto = data.parentId;
    const raw = await api.put(`${endpoint}/${id}`, body);
    return extraer<OptionItem>(raw);
  },

  deleteCatalogoItem: async (endpoint: string, id: string) =>
    formulariosService.setActivoCatalogoItem(endpoint, id, false),

  reactivarCatalogoItem: async (endpoint: string, id: string) =>
    formulariosService.setActivoCatalogoItem(endpoint, id, true),

  setActivoCatalogoItem: async (endpoint: string, id: string, activo: boolean) => {
    await api.put(`${endpoint}/${id}`, { activo });
  },
};