import api from "@/lib/api";
import type { Factura } from "@/types/factura.types";

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.majocovisian.es/api";
export const BASE_BACKEND = API_URL.replace(/\/api$/, "");

export const urlFactura = (ruta?: string | null) =>
  ruta ? `${BASE_BACKEND}${ruta}` : null;

const extract = <T,>(res: any): T =>
  res?.data !== undefined ? (res.data as T) : (res as T);

export const facturasService = {
  getFacturas: async (): Promise<Factura[]> =>
    extract(await api.get("/facturas")),

  // 📤 fetch nativo: SIN headers manuales → multipart correcto garantizado
  subirFactura: async (
    trabajadorId: number,
    mes: string,
    periodo: string,
    file: File,
  ) => {
    const fd = new FormData();
    fd.append("id_empleado", String(trabajadorId));
    fd.append("mes_facturacion", mes);
    fd.append("periodo", periodo);
    fd.append("archivo", file);

    const res = await fetch(`${API_URL}/facturas`, {
      method: "POST",
      body: fd,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => null);
      const msg = Array.isArray(err?.message)
        ? err.message.join(", ")
        : err?.message;
      throw new Error(msg || `Error ${res.status} al subir la factura`);
    }
    return res.json();
  },

  eliminarFactura: async (trabajadorId: number, mes: string) =>
    extract(await api.delete(`/facturas/${trabajadorId}/${mes}`)),

  getMia: async (empleadoId: string | number): Promise<Factura | null> =>
    extract(await api.get(`/facturas/mia/${empleadoId}`)),

  getPorEmpleado: async (id: string): Promise<Factura | null> =>
    extract(await api.get(`/facturas/por-empleado/${id}`)),
};