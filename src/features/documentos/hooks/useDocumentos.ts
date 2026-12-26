import { useState, useCallback, useMemo, useEffect } from "react";
import { getSocketDocumentos, offReconnect } from "@/lib/socket";
import { documentosService } from "../services/documentosService";
import type { Documento } from "@/types/documento.types";
import type { Equipo } from "@/types/equipo.types";

export function useDocumentos() {
  const [documentos, setDocumentos] = useState<Documento[]>([]);
  const [equiposDestino, setEquiposDestino] = useState<Equipo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [filtroMes, setFiltroMes] = useState("todos");
  const [filtroSupervisor, setFiltroSupervisor] = useState("todos");
  const [filtroOrigen, setFiltroOrigen] = useState("todos");
  const cargar = useCallback(async () => {
    try {
      const [documentosCargados, equiposCargados] = await Promise.all([
        documentosService.getDocumentos(),
        documentosService.getEquiposDestino(),
      ]);
      setDocumentos(documentosCargados);
      setEquiposDestino(equiposCargados);
    } catch (error) {
      console.error("Error al cargar documentos:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    cargar();
    const onReconnect = () => cargar();
    const socket = getSocketDocumentos(onReconnect);
    if (!socket) return;
    socket.on("documentos:actualizado", cargar);
    return () => {
      socket.off("documentos:actualizado", cargar);
      offReconnect("documentos", onReconnect);
    };
  }, [cargar]);

  const filtrados = useMemo(() => {
    return documentos.filter(doc => {
      const coincideMes = filtroMes === "todos" || doc.mes === filtroMes;
      const coincideSup = filtroSupervisor === "todos" || doc.supervisorId === filtroSupervisor;
      const coincideOrigen = filtroOrigen === "todos" || doc.subidoPorRol === filtroOrigen;
      return coincideMes && coincideSup && coincideOrigen;
    });
  }, [documentos, filtroMes, filtroOrigen, filtroSupervisor]);

  const kpis = useMemo(() => {
    const enviadosPorAdmin = documentos.filter((doc) => doc.subidoPorRol === "admin").length;
    const enviadosPorSupervisor = documentos.filter((doc) => doc.subidoPorRol === "supervisor").length;
    const destinatarios = documentos.reduce((acc, doc) => acc + doc.destinatarios, 0);

    return {
      total: documentos.length,
      enviadosPorAdmin,
      enviadosPorSupervisor,
      destinatarios,
    };
  }, [documentos]);

  const removeDocumento = useCallback((id: string) => {
    setDocumentos(prev => prev.filter(d => d.id !== id));
    documentosService.deleteDocumento(id);
  }, []);

  const addDocumento = useCallback((doc: Documento) => {
    setDocumentos(prev => [doc, ...prev]);
  }, []);

  return {
    documentos: filtrados,
    allDocumentos: documentos,
    equiposDestino,
    kpis,
    filtroMes,
    setFiltroMes,
    filtroSupervisor,
    setFiltroSupervisor,
    filtroOrigen,
    setFiltroOrigen,
    isLoading,
    removeDocumento,
    addDocumento
  };
}
