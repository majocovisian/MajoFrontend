import { api } from "@/lib/axios";

const extraer = <T>(res: unknown): T => ((res as { data?: T })?.data ?? res) as T;

export type CandidatoVendedor = {
  id: number;
  nombre: string;
  cargo: string | null;
  vendedor: boolean;
  seguimientos: number[];
};

export const vendedoresVodafoneService = {
  listar: async (): Promise<CandidatoVendedor[]> => extraer(await api.get("/bases/vendedores-vodafone")),

  ids: async (): Promise<number[]> => extraer(await api.get("/bases/vendedores-vodafone/ids")),

  cambiar: async (id: number, activo: boolean, seguimientos?: number[]): Promise<void> => {
    await api.put(`/bases/vendedores-vodafone/${id}`, { activo, seguimientos });
  },
};
