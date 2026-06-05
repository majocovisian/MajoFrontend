import { todosLosDocumentos } from "@/mocks/documentos.mock";
import { equiposMock } from "@/mocks/equipos.mock";
import type { Documento, DocumentoUploadInput } from "@/types/documento.types";

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const documentosService = {
  getDocumentos: (): Documento[] => {
    return todosLosDocumentos;
  },
  getEquiposDestino: () => equiposMock,

  uploadDocumento: async (input: DocumentoUploadInput): Promise<Documento> => {
    // Simular carga
    await new Promise(resolve => setTimeout(resolve, 1500));
    const equipo = equiposMock.find((item) => item.id === input.equipoId);

    if (!equipo) {
      throw new Error("No se encontró el equipo seleccionado.");
    }
    
    return {
      id: `DOC-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      nombre: input.file.name,
      supervisorId: equipo.supervisor.id,
      supervisor: equipo.supervisor.nombre,
      equipoId: equipo.id,
      equipo: equipo.nombre,
      area: input.area || equipo.campania,
      fecha: new Date().toISOString().slice(0, 16).replace("T", " "),
      descripcion: input.descripcion || "Archivo cargado para distribución al equipo.",
      mes: input.mes,
      foto: "",
      subidoPor: input.subidoPor,
      subidoPorRol: input.subidoPorRol,
      destinatarios: equipo.miembros.length,
      destinatariosNombres: equipo.miembros.map((miembro) => miembro.nombre),
      tipoArchivo: input.file.type || "application/octet-stream",
      tamano: formatFileSize(input.file.size),
      url: URL.createObjectURL(input.file),
    };
  },

  deleteDocumento: (id: string): void => {
    console.log(`Documento ${id} eliminado (simulado)`);
  }
};
