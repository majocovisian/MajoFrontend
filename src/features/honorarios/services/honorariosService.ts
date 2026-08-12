import api from "@/lib/api";

export interface ReciboHonorarios {
  id: string;
  empleadoId: number;
  empleado: string;
  rol: string;
  estado: "Subido" | "No subido" | "Reemplazado";
  mes: string;
  periodo: string;
  fileName: string | null;
  fileUrl: string | null;
  fileSize: string | null;
  fecha: string;
  reciboId: string | null;
}

export interface MiEstadoHonorarios {
  mesActual: number;
  anioActual: number;
  mesNombre: string;
  puedeSubir: boolean;
  yaEnvio: boolean;
  recibo: {
    id: string;
    estado: string;
    nombreArchivo: string | null;
    fecha: string;
  } | null;
}

export interface MiReciboHistorial {
  id: string;
  mes: number;
  anio: number;
  mesNombre: string;
  periodo: string;
  estado: string;
  nombreArchivo: string | null;
  fecha: string;
}

const MESES_NOMBRES = [
  "ENERO",
  "FEBRERO",
  "MARZO",
  "ABRIL",
  "MAYO",
  "JUNIO",
  "JULIO",
  "AGOSTO",
  "SEPTIEMBRE",
  "OCTUBRE",
  "NOVIEMBRE",
  "DICIEMBRE",
];

function getFileNameFromDisposition(disposition: string | null): string {
  if (!disposition) return "recibo.pdf";
  // Intentar filename*=UTF-8'' primero
  const utf8Match = disposition.match(/filename\*=(?:UTF-8''|utf-8'')(.+)/i);
  if (utf8Match) return decodeURIComponent(utf8Match[1]);
  // Luego filename="..."
  const match = disposition.match(/filename="?([^";]+)"?/);
  return match ? match[1] : "recibo.pdf";
}

async function downloadBlob(
  url: string,
  defaultName: string,
  options?: RequestInit,
) {
  const response = await fetch(url, {
    credentials: "include",
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.message || "Error descargando");
  }

  const blob = await response.blob();
  const blobUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = defaultName;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(blobUrl);
}

export const honorariosService = {
  getLista: async (
    mes?: number,
    anio?: number,
  ): Promise<ReciboHonorarios[]> => {
    try {
      const params: any = {};
      if (mes) params.mes = mes;
      if (anio) params.anio = anio;
      return await api.get("/honorarios/lista", { params });
    } catch (e) {
      console.error("Error cargando lista de honorarios:", e);
      return [];
    }
  },

  getMiEstado: async (): Promise<MiEstadoHonorarios> => {
    try {
      return await api.get("/honorarios/mi-estado");
    } catch (e) {
      console.error("Error cargando mi estado de honorarios:", e);
      return {
        mesActual: new Date().getMonth() + 1,
        anioActual: new Date().getFullYear(),
        mesNombre: MESES_NOMBRES[new Date().getMonth()],
        puedeSubir: false,
        yaEnvio: false,
        recibo: null,
      };
    }
  },

  getMisRecibos: async (): Promise<MiReciboHistorial[]> => {
    try {
      return await api.get("/honorarios/mis-recibos");
    } catch (e) {
      console.error("Error cargando mis recibos:", e);
      return [];
    }
  },

  subirRecibo: async (
    archivos: File[],
    mes: number,
    anio: number,
    empleadoId?: number,
  ) => {
    const formData = new FormData();
    archivos.forEach((file) => formData.append("archivos", file));
    formData.append("mes", mes.toString());
    formData.append("anio", anio.toString());
    if (empleadoId) {
      formData.append("empleadoId", empleadoId.toString());
    }

    return await api.post("/honorarios/subir", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  // Descargar individual → APELLIDO_NOMBRE_MES_AÑO.pdf
  descargarRecibo: async (id: string, fileName?: string) => {
    try {
      await downloadBlob(
        `${api.defaults.baseURL}/honorarios/descargar/${id}`,
        fileName || "recibo.pdf",
      );
    } catch (e: any) {
      console.error("Error descargando recibo:", e);
      alert(e.message || "No se pudo descargar el recibo");
    }
  },

  // Ver PDF en pestaña nueva
  verRecibo: async (id: string) => {
    try {
      const response = await fetch(
        `${api.defaults.baseURL}/honorarios/ver/${id}`,
        { credentials: "include" },
      );

      if (!response.ok) throw new Error("No se pudo abrir el recibo");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      window.open(url, "_blank");
    } catch (e: any) {
      console.error("Error viendo recibo:", e);
      alert(e.message || "No se pudo abrir el recibo");
    }
  },

  // Descargar ZIP → HONORARIOS_(MES_AÑO).zip
  descargarZip: async (ids?: number[], mes?: number, anio?: number) => {
    try {
      const now = new Date();
      const mesVal = mes || now.getMonth() + 1;
      const anioVal = anio || now.getFullYear();
      const mesNombre = MESES_NOMBRES[mesVal - 1];
      const zipName = `HONORARIOS_${mesNombre}_${anioVal}.zip`;

      const response = await fetch(
        `${api.defaults.baseURL}/honorarios/descargar-zip`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: ids || [], mes: mesVal, anio: anioVal }),
        },
      );

      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.message || "Error descargando ZIP");
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = zipName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (e: any) {
      console.error("Error descargando ZIP:", e);
      throw e;
    }
  },

  eliminarRecibo: async (id: string) => {
    return await api.delete(`/honorarios/${id}`);
  },
};
