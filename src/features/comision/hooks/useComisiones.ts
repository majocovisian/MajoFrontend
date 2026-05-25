import { useState, useMemo } from "react";
import { comisionService } from "../services/comisionService";
import { Venta, AsesorResumen } from "@/types/comision.types";

export function useComisiones() {
  const [selectedAsesor, setSelectedAsesor] = useState<AsesorResumen | null>(null);
  
  // En un caso real, esto se cargaría con useEffect
  const allVentas = comisionService.getVentas();
  const asesores = comisionService.getAsesores();
  const metrics = comisionService.getMetricasGlobales();

  const filteredVentas = useMemo(() => {
    if (!selectedAsesor) return allVentas;
    return comisionService.getVentasByAsesor(selectedAsesor.id);
  }, [selectedAsesor, allVentas]);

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
