"use client";

import { useState, useEffect, useCallback } from "react";
import { comisionService } from "../services/comisionService";
import { useComisionesSocket } from "./useComisionesSocket"; // 👈 Importamos el nuevo hook
import type {
  Venta,
  AsesorResumen,
  MetricasComision,
} from "@/types/comision.types";
import type { UserRole } from "@/types/auth.types";

const METRICAS_VACIAS: MetricasComision = {
  total: 0,
  firmadas: 0,
  cierres: 0,
  canceladas: 0,
};

export function useComisiones(role?: UserRole, userId?: number) {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [asesores, setAsesores] = useState<AsesorResumen[]>([]);
  const [metrics, setMetrics] = useState<MetricasComision>(METRICAS_VACIAS);
  const [nombreEquipo, setNombreEquipo] = useState<string>("");
  const [selectedAsesor, setSelectedAsesor] = useState<AsesorResumen | null>(
    null,
  );
  const [loading, setLoading] = useState(true);

  // Carga datos según el rol. Silencioso evita el loading/parpadeo.
  const cargarDatos = useCallback(
    async (silencioso = false) => {
      try {
        if (!silencioso) setLoading(true);
        if (!role || role === "empleado") {
          const data = await comisionService.getMisVentas();
          setVentas(data.ventas);
          setMetrics(data.stats);
        } else if (role === "supervisor") {
          const data = await comisionService.getVentasEquipo();
          setAsesores(data.asesores);
          setMetrics(data.stats);
          setNombreEquipo(data.equipo);
        } else if (role === "admin") {
          const data = await comisionService.getVentasTodas();
          setAsesores(data.asesores);
          setMetrics(data.stats);
        }
      } catch (error) {
        console.error("Error cargando comisiones:", error);
      } finally {
        setLoading(false);
      }
    },
    [role],
  );

  // Carga ventas de un asesor específico.
  const cargarVentasAsesor = useCallback(
    async (idAsesor: string, silencioso = false) => {
      try {
        if (!silencioso) setLoading(true);
        let data;
        if (role === "supervisor") {
          data = await comisionService.getVentasAsesorEquipo(idAsesor);
        } else {
          data = await comisionService.getVentasAsesorAdmin(idAsesor);
        }
        setVentas(data.ventas);
        setMetrics(data.stats);
      } catch (error) {
        console.error("Error cargando ventas del asesor:", error);
      } finally {
        setLoading(false);
      }
    },
    [role],
  );

  // Carga inicial
  useEffect(() => {
    cargarDatos(false);
  }, [cargarDatos]);

  // Carga al seleccionar asesor
  useEffect(() => {
    if (selectedAsesor) {
      cargarVentasAsesor(selectedAsesor.id_empleado, false);
    }
  }, [selectedAsesor, cargarVentasAsesor]);

  // 🔥 AQUÍ ESTÁ LA MAGIA: Escuchamos el socket y actuamos en silencio
  useComisionesSocket((payload) => {
    console.log(
      `[WS Comisiones] Acción detectada: ${payload.action}`,
      payload.comision,
    );

    // Determinamos si nos afecta (para no recargar innecesariamente)
    const idAsesorVenta = String(payload.comision.id_asesor);
    let nosAfecta = true;

    if (role === "empleado" && userId) {
      nosAfecta = idAsesorVenta === String(userId);
    } else if (selectedAsesor) {
      nosAfecta = idAsesorVenta === selectedAsesor.id_empleado;
    }

    // Si nos afecta, recargamos los datos en modo "silencioso" (sin spinner de carga)
    if (nosAfecta) {
      if (selectedAsesor) {
        cargarVentasAsesor(selectedAsesor.id_empleado, true);
      } else {
        cargarDatos(true);
      }
    }
  });

  const handleSelectAsesor = (asesor: AsesorResumen) => {
    setSelectedAsesor(asesor);
    setVentas([]);
    setMetrics(METRICAS_VACIAS);
  };

  const handleClearSelection = () => {
    setSelectedAsesor(null);
    setVentas([]);
    setMetrics(METRICAS_VACIAS);
    cargarDatos(false);
  };

  const refresh = () => {
    if (selectedAsesor) {
      cargarVentasAsesor(selectedAsesor.id_empleado, true);
    } else {
      cargarDatos(true);
    }
  };

  return {
    ventas,
    asesores,
    metrics,
    nombreEquipo,
    selectedAsesor,
    loading,
    handleSelectAsesor,
    handleClearSelection,
    refresh,
  };
}
