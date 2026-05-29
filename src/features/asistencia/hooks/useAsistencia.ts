import { useState, useMemo, useEffect } from "react";
import { asistenciaService, AsistenciaKpis } from "../services/asistenciaService";
import type { RegistroAsistencia } from "@/types/asistencia.types";
import type { UserRole } from "@/types/auth.types";

export function useAsistencia(role: UserRole = "admin", userId?: number) {
  const [registros, setRegistros] = useState<RegistroAsistencia[]>([]);
  const [kpis, setKpis] = useState<AsistenciaKpis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState("10/25/2023");

  useEffect(() => {
    // Simulación de carga inicial
    const loadData = async () => {
      const data = asistenciaService.getRegistrosHoy(role, userId);
      const stats = asistenciaService.getKpisHoy(role, userId);
      setRegistros(data);
      setKpis(stats);
      setIsLoading(false);
    };
    loadData();
  }, [role, userId]);

  const filteredRegistros = useMemo(() => {
    return registros.filter(r => 
      r.empleadoNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.id.toString().includes(searchTerm)
    );
  }, [registros, searchTerm]);

  const handleSearch = (term: string) => setSearchTerm(term);
  const handleClear = () => setSearchTerm("");

  return {
    registros: filteredRegistros,
    kpis,
    isLoading,
    searchTerm,
    setSearchTerm: handleSearch,
    clearSearch: handleClear,
    selectedDate,
    setSelectedDate
  };
}
