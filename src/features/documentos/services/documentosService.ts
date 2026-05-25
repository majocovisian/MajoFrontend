import { todosLosDocumentos } from "@/mocks/documentos.mock";
import { Documento } from "@/types/documento.types";

export const documentosService = {
  getDocumentos: (): Documento[] => {
    return todosLosDocumentos;
  },

  uploadDocumento: async (file: File, metadata: Partial<Documento>): Promise<Documento> => {
    // Simular carga
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return {
      id: Math.random().toString(36).substr(2, 9),
      nombre: file.name,
      supervisorId: metadata.supervisorId || "",
      supervisor: metadata.supervisor || "",
      area: metadata.area || "",
      fecha: new Date().toLocaleDateString(),
      descripcion: metadata.descripcion || "Archivo cargado",
      mes: metadata.mes || "",
      foto: metadata.foto || "",
      url: URL.createObjectURL(file)
    } as Documento & { url: string };
  },

  deleteDocumento: (id: string): void => {
    console.log(`Documento ${id} eliminado (simulado)`);
  }
};
