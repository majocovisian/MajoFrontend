import { api } from "@/lib/axios";
import type { CatalogoKey } from "@/types/catalogo.types";
import type { VentaComentario } from "@/types/venta.types";
import { aComentario, type ComentarioApi } from "./ventasService";

const extraer = <T>(res: unknown): T => ((res as { data?: T })?.data ?? res) as T;

export type NivelAcceso = "ninguno" | "registrar" | "ver" | "editar";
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
export type TipoPlantilla = "vodafone" | "subida" | "personalizada";
export type Seccion = "general" | "base" | "canceladas";

export type TablaVentas = {
  id: number;
  nombre: string;
  color: string;
  tipo: TipoPlantilla;
  columnas: ColumnaTabla[];
  plantilla: { id: number; nombre: string };
  responsable: Persona | null;
  accesos: Partial<Record<Seccion, NivelAcceso>>;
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
  cargo: string;
  responsable: boolean;
  seguimientos: number[];
  niveles: Partial<Record<Seccion, NivelAcceso>>;
};

type DatosFila = { datos: Record<string, string>; id_usuario?: number };

export const nuevoIdColumna = () => `c_${crypto.getRandomValues(new Uint32Array(2)).join("").slice(0, 16)}`;

const URL = "/ventas-tablas";

export const tablasService = {
  listar: async (): Promise<TablaVentas[]> => extraer(await api.get(URL)),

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

  historial: async (idTabla: number, idFila: number, columna?: string): Promise<VentaComentario[]> =>
    extraer<ComentarioApi[]>(await api.get(`${URL}/${idTabla}/filas/${idFila}/historial${columna ? `/${columna}` : ""}`)).map(aComentario),

  eliminarFila: async (idTabla: number, idFila: number): Promise<void> => {
    await api.delete(`${URL}/${idTabla}/filas/${idFila}`);
  },

  permisos: async (id: number): Promise<PermisosUsuario[]> => extraer(await api.get(`${URL}/${id}/permisos`)),

  guardarPermiso: async (id: number, datos: { id_usuario: number; seccion: Seccion; nivel: NivelAcceso; seguimientos?: number[] }): Promise<void> => {
    await api.put(`${URL}/${id}/permisos`, datos);
  },
};
