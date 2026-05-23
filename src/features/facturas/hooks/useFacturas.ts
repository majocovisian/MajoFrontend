import { useState, useMemo } from "react";
import { facturasService } from "../services/facturasService";
import { Factura } from "@/types/factura.types";

export function useFacturas() {
  const [facturas, setFacturas] = useState<Factura[]>(() => facturasService.getFacturas());
  const [filtroEmpleado, setFiltroEmpleado] = useState("todos");
  const isLoading = false;

  const listaNombres = useMemo(() => {
    return ["todos", ...Array.from(new Set(facturas.map(f => f.empleado)))];
  }, [facturas]);

  const facturasFiltradas = useMemo(() => {
    return facturas.filter(f => filtroEmpleado === "todos" || f.empleado === filtroEmpleado);
  }, [facturas, filtroEmpleado]);

  const updateFacturaFile = async (id: number, file: File) => {
    try {
      const updates = await facturasService.updateFactura(id, file);
      setFacturas(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
    } catch (error) {
      console.error("Error al actualizar factura:", error);
    }
  };

  const removeFactura = (id: number) => {
    setFacturas(prev => prev.filter(f => f.id !== id));
    facturasService.deleteFactura(id);
  };

  return {
    facturas: facturasFiltradas,
    listaNombres,
    filtroEmpleado,
    setFiltroEmpleado,
    isLoading,
    updateFacturaFile,
    removeFactura
  };
}
