import { api } from "@/lib/axios";
import type { ColumnaTabla, Persona, TipoPlantilla } from "@/features/ventas/services/tablasService";

const extraer = <T>(res: unknown): T => ((res as { data?: T })?.data ?? res) as T;

export type Plantilla = {
  id: number;
  nombre: string;
  color: string;
  tipo: TipoPlantilla;
  columnas: ColumnaTabla[];
  tablas: number;
  protegida: boolean;
  id_campana: number | null;
};

export type Campana = { id: number; nombre: string; activo: boolean };

export type TablaDePlantilla = {
  id: number;
  nombre: string;
  responsable: Persona | null;
  compartida: number;
};

export type Candidato = Persona & { cargo: string | null };

const URL = "/ventas-plantillas";

export const plantillasService = {
  listar: async (): Promise<Plantilla[]> => extraer(await api.get(URL)),

  guardar: async (id: number | null, datos: { nombre: string; color: string; columnas?: ColumnaTabla[]; id_campana: number | null }): Promise<void> => {
    await (id === null ? api.post(URL, datos) : api.patch(`${URL}/${id}`, datos));
  },

  campanas: async (): Promise<Campana[]> =>
    extraer<Campana[]>(await api.get("/catalogos/campanas")).map((c) => ({ ...c, id: Number(c.id) })),

  duplicar: async (id: number): Promise<void> => {
    await api.post(`${URL}/${id}/duplicar`);
  },

  eliminar: async (id: number): Promise<void> => {
    await api.delete(`${URL}/${id}`);
  },

  tablas: async (id: number): Promise<TablaDePlantilla[]> => extraer(await api.get(`${URL}/${id}/tablas`)),

  candidatos: async (id: number): Promise<Candidato[]> => extraer(await api.get(`${URL}/${id}/candidatos`)),

  crearTabla: async (id: number, datos: { nombre: string; id_responsable: number }): Promise<void> => {
    await api.post(`${URL}/${id}/tablas`, datos);
  },

  quitarTabla: async (idTabla: number): Promise<void> => {
    await api.delete(`${URL}/tablas/${idTabla}`);
  },
};
