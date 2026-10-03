import api from "@/lib/api";
import type { Factura } from "@/types/factura.types";
import { API_BASE_URL, BACKEND_URL } from "@/lib/config";

export const urlFactura = (ruta?: string | null) =>
  ruta ? `${BACKEND_URL}${ruta}` : null;

export async function descargarFactura(factura: Factura): Promise<void> {
  const url = urlFactura(factura.fileUrl);
  if (!url) return;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Error ${res.status}`);
    const blob = await res.blob();
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = factura.fileName || `Factura_${factura.empleado}.pdf`;
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    URL.revokeObjectURL(enlace.href);
  } catch {
    window.open(url, "_blank");
  }
}

const extract = <T,>(res: any): T =>
  res?.data !== undefined ? (res.data as T) : (res as T);

export const facturasService = {
  getFacturas: async (): Promise<Factura[]> =>
    extract(await api.get("/facturas")),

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

    const res = await fetch(`${API_BASE_URL}/facturas`, {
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