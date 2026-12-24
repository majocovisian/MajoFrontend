import { api } from "@/lib/axios";
import type { CatalogoKey } from "@/types/catalogo.types";
import type { VentaComentario } from "@/types/venta.types";
import { aComentario, type ComentarioApi } from "./ventasService";

const extraer = <T>(res: unknown): T => ((res as { data?: T })?.data ?? res) as T;

export type NivelAcceso = "ninguno" | "ver" | "editar";
export type TipoColumna = "texto" | "seleccion" | "comentario" | "opciones" | "estado" | "usuario";

export type ColumnaTabla = {
  id: string;
  nombre: string;
  tipo: TipoColumna;
  catalogo?: CatalogoKey;
  opciones?: { nombre: string; color?: string }[];
  etapa?: string;
  obligatoria?: boolean;
};

export type Persona = { id: number; nombre: string };

export type TablaVentas = {
  id: number;
  nombre: string;
  color: string;
  tipo: "vodafone" | "subida" | "personalizada";
  columnas: ColumnaTabla[];
  nivel: NivelAcceso;
};

export type FilaTabla = {
  id: number;
  datos: Record<string, string>;
  /** Entradas del historial por cada columna de comentario. */
  historial: Record<string, number>;
  creado_en: string;
  usuario: Persona;
};

export type PermisosUsuario = {
  id: number;
  nombre: string;
  rol: string;
  cargo: string | null;
  niveles: Record<string, NivelAcceso | null>;
};

type DatosTabla = { nombre: string; color: string; columnas?: ColumnaTabla[] };
type DatosFila = { datos: Record<string, string>; id_usuario?: number };

export const nuevoIdColumna = () => `c_${crypto.getRandomValues(new Uint32Array(2)).join("").slice(0, 16)}`;

const URL = "/ventas-tablas";

export const tablasService = {
  listar: async (): Promise<TablaVentas[]> => extraer(await api.get(URL)),

  guardar: async (id: number | null, datos: DatosTabla): Promise<void> => {
    await (id === null ? api.post(URL, datos) : api.patch(`${URL}/${id}`, datos));
  },

  eliminar: async (id: number): Promise<void> => {
    await api.delete(`${URL}/${id}`);
  },

  filas: async (
    id: number,
    params: { page: number; limit: number; search?: string; hoja?: string },
  ): Promise<{ total: number; filas: FilaTabla[] }> => extraer(await api.get(`${URL}/${id}/filas`, { params })),

  responsables: async (id: number): Promise<Persona[]> => extraer(await api.get(`${URL}/${id}/responsables`)),

  personas: async (id: number): Promise<Persona[]> => extraer(await api.get(`${URL}/${id}/personas`)),

  guardarFila: async (idTabla: number, idFila: number | null, datos: DatosFila): Promise<void> => {
    const url = `${URL}/${idTabla}/filas`;
    await (idFila === null ? api.post(url, datos) : api.patch(`${url}/${idFila}`, datos));
  },

  historial: async (idTabla: number, idFila: number, columna: string): Promise<VentaComentario[]> =>
    extraer<ComentarioApi[]>(await api.get(`${URL}/${idTabla}/filas/${idFila}/historial/${columna}`)).map(aComentario),

  eliminarFila: async (idTabla: number, idFila: number): Promise<void> => {
    await api.delete(`${URL}/${idTabla}/filas/${idFila}`);
  },

  permisos: async (): Promise<PermisosUsuario[]> => extraer(await api.get(`${URL}/permisos`)),

  guardarPermiso: async (datos: { id_tabla: number; id_usuario: number; nivel: NivelAcceso }): Promise<void> => {
    await api.put(`${URL}/permisos`, datos);
  },
};
