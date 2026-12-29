import { api } from "@/lib/axios";

const extraer = <T>(res: unknown): T => ((res as { data?: T })?.data ?? res) as T;

export type OpcionColor = { id: number; nombre: string; color: string };

export type EstadoCatalogo = OpcionColor & {
  orden: number;
  activo: boolean;
  registros: number;
};

const catalogoColor = (url: string) => ({
  activos: async (): Promise<OpcionColor[]> => extraer(await api.get(url)),
  catalogo: async (): Promise<EstadoCatalogo[]> => extraer(await api.get(`${url}/catalogo`)),
  crear: async (datos: { nombre: string; color: string }): Promise<void> => {
    await api.post(url, datos);
  },
  actualizar: async (id: number, cambios: { nombre?: string; color?: string; activo?: boolean }): Promise<void> => {
    await api.patch(`${url}/${id}`, cambios);
  },
  ordenar: async (ids: number[]): Promise<void> => {
    await api.patch(`${url}/orden`, { ids });
  },
  eliminar: async (id: number): Promise<void> => {
    await api.delete(`${url}/${id}`);
  },
});

export type CatalogoColorApi = ReturnType<typeof catalogoColor>;

export const CATALOGOS_COLOR = {
  estados: {
    titulo: "Estados de venta",
    opcion: "estado",
    descripcion: "Nombre, color y orden con que aparecen los estados en todo el sistema",
    api: catalogoColor("/bases/estados"),
  },
  seguimientos: {
    titulo: "Seguimientos",
    opcion: "seguimiento",
    descripcion: "Opciones del select de seguimiento en las ventas canceladas; los cambios se ven al instante",
    api: catalogoColor("/bases/seguimientos"),
  },
};

export type ClaveCatalogoColor = keyof typeof CATALOGOS_COLOR;
