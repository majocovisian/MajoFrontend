import { API_BASE_URL } from "@/lib/config";

export interface Empleado {
  id: string;
  nombre: string;
  estado: string;
}

export interface ReporteDiarioParams {
  fecha?: string;
  estado?: "activo" | "inactivo" | "todos";
}

export interface ReporteMensualParams {
  mes: number;
  anio: number;
  empleadosIds?: string[];
  estado?: "activo" | "inactivo" | "todos";
}

export interface ReporteVentasParams {
  tipoPeriodo: "dia" | "mes";
  fecha: string;
  empleadosIds?: string[];
  estados?: string[];
  estadoEmpleados?: "activo" | "inactivo" | "todos";
}

export interface ReportePracticantesParams {
  mes: number;
  anio: number;
  practicantesIds?: string[];
}

export const exportarService = {
  // null = sin restricción (admin); lista = solo esos empleados (supervisor)
  getEmpleadosPermitidos: async (): Promise<{
    ids: string[] | null;
    tienePracticantes: boolean;
  }> => {
    const response = await fetch(`${API_BASE_URL}/reportes/empleados-permitidos`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });
    if (!response.ok) throw new Error("Error al obtener alcance de exportación");
    const data = await response.json();
    return {
      ids: Array.isArray(data?.ids) ? data.ids.map(String) : null,
      tienePracticantes: data?.tienePracticantes !== false,
    };
  },

  getEmpleados: async (): Promise<Empleado[]> => {
    const response = await fetch(`${API_BASE_URL}/usuarios/todos-empleados`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    if (!response.ok) throw new Error("Error al obtener empleados");

    const data = await response.json();
    return Array.isArray(data) ? data : data.data || [];
  },

  generarReporteDiario: async (
    params: ReporteDiarioParams,
    onProgress: (progreso: number) => void,
  ): Promise<void> => {
    try {
      onProgress(10);

      const queryParams = new URLSearchParams();
      if (params.fecha) queryParams.append("fecha", params.fecha);
      if (params.estado) queryParams.append("estado", params.estado);

      const response = await fetch(
        `${API_BASE_URL}/reportes/diario?${queryParams.toString()}`,
        {
          method: "GET",
          headers: {
            "Content-Type":
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          },
          credentials: "include",
        },
      );

      if (!response.ok) {
        if (response.status === 401)
          throw new Error("No autorizado. Inicia sesión nuevamente.");
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      onProgress(60);
      const blob = await response.blob();
      onProgress(80);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const fechaStr = params.fecha || new Date().toISOString().split("T")[0];
      link.download = `REPORTE_DIARIO_${fechaStr}.xlsx`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      onProgress(100);
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error) {
      console.error("Error en reporte diario:", error);
      throw error;
    }
  },

  generarReporteMensual: async (
    params: ReporteMensualParams,
    onProgress: (progreso: number) => void,
  ): Promise<void> => {
    try {
      onProgress(10);

      const queryParams = new URLSearchParams();
      queryParams.append("mes", params.mes.toString());
      queryParams.append("anio", params.anio.toString());
      if (params.estado) queryParams.append("estado", params.estado);
      if (params.empleadosIds && params.empleadosIds.length > 0) {
        params.empleadosIds.forEach((id) =>
          queryParams.append("empleadosIds", id),
        );
      }

      const response = await fetch(
        `${API_BASE_URL}/reportes/mensual?${queryParams.toString()}`,
        {
          method: "GET",
          headers: {
            "Content-Type":
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          },
          credentials: "include",
        },
      );

      if (!response.ok) {
        if (response.status === 401)
          throw new Error("No autorizado. Inicia sesión nuevamente.");
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      onProgress(60);
      const blob = await response.blob();
      onProgress(80);

      const contentDisposition = response.headers.get("content-disposition");
      let filename = `REPORTE_MENSUAL_${String(params.mes).padStart(2, "0")}_${params.anio}.xlsx`;

      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^"]+)"?/);
        if (match && match[1]) filename = match[1];
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      onProgress(100);
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error) {
      console.error("Error en reporte mensual:", error);
      throw error;
    }
  },

  generarReporteVentas: async (
    params: ReporteVentasParams,
    onProgress: (progreso: number) => void,
  ): Promise<void> => {
    try {
      onProgress(10);

      const queryParams = new URLSearchParams();
      queryParams.append("tipoPeriodo", params.tipoPeriodo);
      queryParams.append("fecha", params.fecha);
      if (params.empleadosIds && params.empleadosIds.length > 0) {
        params.empleadosIds.forEach((id) =>
          queryParams.append("empleadosIds", id),
        );
      }
      if (params.estados && params.estados.length > 0) {
        params.estados.forEach((estado) =>
          queryParams.append("estados", estado),
        );
      }
      if (params.estadoEmpleados) {
        queryParams.append("estadoEmpleados", params.estadoEmpleados);
      }

      const response = await fetch(
        `${API_BASE_URL}/reportes/ventas?${queryParams.toString()}`,
        {
          method: "GET",
          headers: {
            "Content-Type":
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          },
          credentials: "include",
        },
      );

      if (!response.ok) {
        if (response.status === 401)
          throw new Error("No autorizado. Inicia sesión nuevamente.");
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      onProgress(60);
      const blob = await response.blob();
      onProgress(80);

      const contentDisposition = response.headers.get("content-disposition");
      const tipoReporte = params.tipoPeriodo === "mes" ? "MENSUAL" : "DIARIO";
      let filename = `REPORTE_VENTA_${tipoReporte}_${params.fecha.replace(/-/g, "_")}.xlsx`;

      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^"]+)"?/);
        if (match && match[1]) filename = match[1];
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      onProgress(100);
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error) {
      console.error("Error en reporte de ventas:", error);
      throw error;
    }
  },

  getPracticantes: async (): Promise<Empleado[]> => {
    const response = await fetch(`${API_BASE_URL}/empleados`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });
    if (!response.ok) throw new Error("Error al obtener practicantes");
    const data = await response.json();
    const lista = Array.isArray(data) ? data : data.data || [];
    return lista
      .filter((e: any) => String(e.type || "").toLowerCase().includes("practicante"))
      .map((e: any) => ({ id: String(e.id), nombre: e.name, estado: e.status }));
  },

  generarReportePracticantes: async (
    params: ReportePracticantesParams,
    onProgress: (progreso: number) => void,
  ): Promise<void> => {
    try {
      onProgress(10);
      const queryParams = new URLSearchParams();
      queryParams.append("mes", params.mes.toString());
      queryParams.append("anio", params.anio.toString());
      if (params.practicantesIds?.length) {
        params.practicantesIds.forEach((id) => queryParams.append("empleadosIds", id));
      }
      const response = await fetch(
        `${API_BASE_URL}/reportes/practicantes?${queryParams.toString()}`,
        {
          method: "GET",
          headers: {
            "Content-Type":
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          },
          credentials: "include",
        },
      );
      if (!response.ok) {
        if (response.status === 401)
          throw new Error("No autorizado. Inicia sesión nuevamente.");
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
      onProgress(60);
      const blob = await response.blob();
      onProgress(80);
      const contentDisposition = response.headers.get("content-disposition");
      let filename = `REPORTE_PRACTICANTES_${String(params.mes).padStart(2, "0")}_${params.anio}.xlsx`;
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^"]+)"?/);
        if (match && match[1]) filename = match[1];
      }
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      onProgress(100);
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error) {
      console.error("Error en reporte de practicantes:", error);
      throw error;
    }
  },
};
