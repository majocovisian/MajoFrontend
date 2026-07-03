import { useState, useMemo } from "react";
import { comisionService } from "../services/comisionService";
import { Venta, AsesorResumen } from "@/types/comision.types";
import type { UserRole } from "@/types/auth.types";

export function useComisiones(role?: UserRole, userId?: number) {
  const [selectedAsesor, setSelectedAsesor] = useState<AsesorResumen | null>(null);
  
  // En un caso real, esto se cargaría con useEffect
  const allVentas = comisionService.getVentas(role, userId);
  const asesores = comisionService.getAsesores(role, userId);
  const metrics = comisionService.getMetricasGlobales(role, userId);

  const filteredVentas = useMemo(() => {
    if (!selectedAsesor) return allVentas;
    return comisionService.getVentasByAsesor(selectedAsesor.id, role, userId);
  }, [selectedAsesor, allVentas, role, userId]);

  const handleSelectAsesor = (asesor: AsesorResumen) => setSelectedAsesor(asesor);
  const handleClearSelection = () => setSelectedAsesor(null);

  const conversionRate = useMemo(() => {
    const total = filteredVentas.length;
    const closed = filteredVentas.filter(v => v.estado === "CIERRE COMPLETO").length;
    return total > 0 ? ((closed / total) * 100).toFixed(1) : "0.0";
  }, [filteredVentas]);

  return {
    ventas: filteredVentas,
    asesores,
    metrics,
    selectedAsesor,
    handleSelectAsesor,
    handleClearSelection,
    conversionRate
  };
}
