import { useState, useCallback, useMemo } from "react";
import { documentosService } from "../services/documentosService";
import { Documento } from "@/types/documento.types";

export function useDocumentos() {
  const [documentos, setDocumentos] = useState<Documento[]>(() => documentosService.getDocumentos());
  const [isLoading] = useState(false);
  
  const [filtroMes, setFiltroMes] = useState("todos");
  const [filtroSupervisor, setFiltroSupervisor] = useState("todos");

  const filtrados = useMemo(() => {
    return documentos.filter(doc => {
      const coincideMes = filtroMes === "todos" || doc.mes === filtroMes;
      const coincideSup = filtroSupervisor === "todos" || doc.supervisorId === filtroSupervisor;
      return coincideMes && coincideSup;
    });
  }, [documentos, filtroMes, filtroSupervisor]);

  const removeDocumento = useCallback((id: string) => {
    setDocumentos(prev => prev.filter(d => d.id !== id));
    documentosService.deleteDocumento(id);
  }, []);

  const addDocumento = useCallback((doc: Documento) => {
    setDocumentos(prev => [doc, ...prev]);
  }, []);

  return {
    documentos: filtrados,
    filtroMes,
    setFiltroMes,
    filtroSupervisor,
    setFiltroSupervisor,
    isLoading,
    removeDocumento,
    addDocumento
  };
}
