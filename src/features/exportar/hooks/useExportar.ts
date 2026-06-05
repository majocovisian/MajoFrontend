import { useState, useCallback } from "react";
import { exportarService } from "../services/exportarService";

export function useExportar() {
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);

  const exportarExcel = useCallback(async () => {
    setIsExporting(true);
    setProgress(0);
    
    try {
      await exportarService.generarReporteDiario((p) => {
        setProgress(p);
      });
      console.log("Reporte generado con éxito");
    } catch (error) {
      console.error("Error al exportar:", error);
    } finally {
      setIsExporting(false);
    }
  }, []);

  return {
    isExporting,
    progress,
    exportarExcel
  };
}
