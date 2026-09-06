import api from "@/lib/api";

const unwrap = (res: any) =>
  res && typeof res === "object" && "status" in res && "data" in res
    ? res.data
    : res;

export const metaService = {
  getMeta: async (mes: number, anio: number): Promise<number> => {
    const res = unwrap(await api.get(`/meta/mensual?mes=${mes}&anio=${anio}`));
    return Number(res?.valor ?? 100);
  },
  setMeta: async (mes: number, anio: number, valor: number): Promise<number> => {
    const res = unwrap(await api.put("/meta/mensual", { mes, anio, valor }));
    return Number(res?.valor ?? valor);
  },
};