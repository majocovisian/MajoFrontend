import { useState, useCallback } from "react";
import {
  exportarService,
  ReporteDiarioParams,
  ReporteMensualParams,
  ReporteVentasParams,
  ReportePracticantesParams,
} from "src/features/exportar/services/exportarService";

export type TipoReporte = "diario" | "mensual" | "ventas" | "practicantes";

export function useExportar() {
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [tipoReporte, setTipoReporte] = useState<TipoReporte>("diario");

  const exportarDiario = useCallback(async (params: ReporteDiarioParams) => {
    setIsExporting(true);
    setProgress(0);
    setTipoReporte("diario");

    try {
      await exportarService.generarReporteDiario(params, (p) => setProgress(p));
      console.log("✅ Reporte diario generado con éxito");
    } catch (error) {
      console.error("❌ Error al exportar reporte diario:", error);
      alert("Error al generar el reporte diario. Intente nuevamente.");
    } finally {
      setTimeout(() => {
        setIsExporting(false);
        setProgress(0);
      }, 500);
    }
  }, []);

  const exportarMensual = useCallback(async (params: ReporteMensualParams) => {
    setIsExporting(true);
    setProgress(0);
    setTipoReporte("mensual");

    try {
      await exportarService.generarReporteMensual(params, (p) =>
        setProgress(p),
      );
      console.log("✅ Reporte mensual generado con éxito");
    } catch (error) {
      console.error("❌ Error al exportar reporte mensual:", error);
      alert("Error al generar el reporte mensual. Intente nuevamente.");
    } finally {
      setTimeout(() => {
        setIsExporting(false);
        setProgress(0);
      }, 500);
    }
  }, []);

  const exportarVentas = useCallback(async (params: ReporteVentasParams) => {
    setIsExporting(true);
    setProgress(0);
    setTipoReporte("ventas");

    try {
      await exportarService.generarReporteVentas(params, (p) => setProgress(p));
      console.log("✅ Reporte de ventas generado con éxito");
    } catch (error) {
      console.error("❌ Error al exportar reporte de ventas:", error);
      alert("Error al generar el reporte de ventas. Intente nuevamente.");
    } finally {
      setTimeout(() => {
        setIsExporting(false);
        setProgress(0);
      }, 500);
    }
  }, []);

  const exportarPracticantes = useCallback(
    async (params: ReportePracticantesParams) => {
      setIsExporting(true);
      setProgress(0);
      setTipoReporte("practicantes");
      try {
        await exportarService.generarReportePracticantes(params, (p) =>
          setProgress(p),
        );
        console.log("✅ Reporte de practicantes generado con éxito");
      } catch (error) {
        console.error("❌ Error al exportar reporte de practicantes:", error);
        alert("Error al generar el reporte de practicantes. Intente nuevamente.");
      } finally {
        setTimeout(() => {
          setIsExporting(false);
          setProgress(0);
        }, 500);
      }
    },
    [],
  );

  return {
    isExporting,
    progress,
    tipoReporte,
    exportarDiario,
    exportarMensual,
    exportarVentas,
    exportarPracticantes,
  };
}
