import { equiposService } from "@/features/equipos/services/equiposService";
import type { Equipo } from "@/types/equipo.types";
import type { Documento, DocumentoUploadInput } from "@/types/documento.types";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api";
const BACKEND_URL = API_URL.replace(/\/api\/?$/, "");

function authHeaders(): HeadersInit {
  let token: string | null = null;
  if (typeof window !== "undefined") {
    try {
      const authUser = JSON.parse(localStorage.getItem("authUser") ?? "null");
      token = authUser?.token ?? null;
    } catch {
      token = null;
    }
    token ??= localStorage.getItem("token") ?? localStorage.getItem("access_token");
  }
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function mapDocumento(raw: any): Documento {
  const fecha = raw.fecha_subida ? new Date(raw.fecha_subida) : new Date();
  return {
    id: String(raw.id), nombre: raw.nombre_archivo, supervisorId: String(raw.supervisorId ?? raw.id_empleado ?? ""),
    supervisor: raw.supervisor ?? "Supervisor", equipoId: "", equipo: "Equipo supervisor", area: raw.categoria ?? "General",
    fecha: fecha.toLocaleString("es-PE"), descripcion: raw.categoria ?? "Documento enviado por supervisor",
    mes: `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`, foto: "", subidoPor: raw.supervisor ?? "Supervisor",
    subidoPorRol: "supervisor", destinatarios: 0, destinatariosNombres: [], tipoArchivo: raw.nombre_archivo?.split(".").pop()?.toUpperCase() ?? "ARCHIVO",
    tamano: `${Math.max(1, Math.round(Number(raw.peso_bytes ?? 0) / 1024))} KB`,
    url: raw.ruta_archivo?.startsWith("http") ? raw.ruta_archivo : `${BACKEND_URL}${raw.ruta_archivo ?? ""}`,
  };
}

export const documentosService = {
  async descargarZip(empleadoId?: string): Promise<void> {
    const query = empleadoId && empleadoId !== "todos" ? `?empleadoId=${encodeURIComponent(empleadoId)}` : "";
    const response = await fetch(`${API_URL}/documentos/descargar-zip${query}`, {
      headers: authHeaders(),
      credentials: "include",
    });
    if (!response.ok) throw new Error(`No se pudo descargar el ZIP (${response.status})`);
    const blobUrl = URL.createObjectURL(await response.blob());
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = empleadoId && empleadoId !== "todos" ? `DOCUMENTOS_${empleadoId}.zip` : "DOCUMENTOS_MAJO.zip";
    link.click();
    link.remove();
    URL.revokeObjectURL(blobUrl);
  },

  async getDocumentos(): Promise<Documento[]> {
    let currentUser: any = null;
    if (typeof window !== "undefined") {
      try { currentUser = JSON.parse(localStorage.getItem("authUser") ?? "null"); } catch { currentUser = null; }
    }
    const endpoint = (currentUser?.rol === "empleado" || currentUser?.rol === "practicante") && currentUser?.id
      ? `${API_URL}/documentos/empleado/${currentUser.id_empleado ?? currentUser.id}`
      : `${API_URL}/documentos`;
    const response = await fetch(endpoint, { headers: authHeaders(), cache: "no-store" });
    if (!response.ok) throw new Error(`No se pudieron cargar los documentos (${response.status})`);
    const data = await response.json();
    return Array.isArray(data) ? data.map(mapDocumento) : [];
  },

  async getDocumentosPorEmpleado(idEmpleado: string | number): Promise<Documento[]> {
    const response = await fetch(`${API_URL}/documentos/empleado/${idEmpleado}`, { headers: authHeaders(), cache: "no-store" });
    if (!response.ok) throw new Error(`No se pudieron cargar los documentos del empleado (${response.status})`);
    const data = await response.json();
    return Array.isArray(data) ? data.map(mapDocumento) : [];
  },
  getEquiposDestino: (): Promise<Equipo[]> => equiposService.getEquipos(),

  async uploadDocumento(input: DocumentoUploadInput): Promise<Documento> {
    const formData = new FormData();
    formData.append("archivo", input.file);
    formData.append("categoria", input.area || "General");
    const response = await fetch(`${API_URL}/documentos`, { method: "POST", headers: authHeaders(), body: formData });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.message ?? `No se pudo subir el documento (${response.status})`);
    }
    return mapDocumento(await response.json());
  },

  async deleteDocumento(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/documentos/${id}`, { method: "DELETE", headers: authHeaders() });
    if (!response.ok) throw new Error(`No se pudo eliminar el documento (${response.status})`);
  }
};
