"use client";

import { useState, useEffect, useCallback } from "react";
import { comisionService } from "../services/comisionService";
import type {
  Venta,
  AsesorResumen,
  MetricasComision,
} from "@/types/comision.types";
import type { UserRole } from "@/types/auth.types";
import type { Socket } from "socket.io-client";

const METRICAS_VACIAS: MetricasComision = {
  total: 0,
  firmadas: 0,
  cierres: 0,
  canceladas: 0,
};

export function useComisiones(
  role?: UserRole,
  userId?: number,
  socket?: Socket | null,
) {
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

  // Carga inicial con loading visible
  useEffect(() => {
    cargarDatos(false);
  }, [cargarDatos]);

  // Carga al seleccionar asesor con loading visible
  useEffect(() => {
    if (selectedAsesor) {
      cargarVentasAsesor(selectedAsesor.id_empleado, false);
    }
  }, [selectedAsesor, cargarVentasAsesor]);

  // Determina si un evento de socket afecta a este usuario.
  // Empleado: solo si la venta es suya.
  // Supervisor/Admin en listado: siempre (porque las métricas globales cambian).
  // Supervisor/Admin en vista de asesor: solo si la venta es de ese asesor.
  const meAfecta = useCallback(
    (venta: any): boolean => {
      if (!venta || !venta.id_asesor) return true; // Si no hay info, recargar por seguridad

      const idAsesorVenta = String(venta.id_asesor);

      if (!role || role === "empleado") {
        // Empleado: solo le afecta si la venta es suya
        // userId no lo tenemos acá directamente, pero podemos comparar
        // con las ventas actuales
        return (
          ventas.some((v) => v.id === String(venta.id)) ||
          idAsesorVenta === String(ventas[0]?.id_asesor)
        );
      }

      if (selectedAsesor) {
        // Supervisor/Admin viendo un asesor: solo si es ese asesor
        return idAsesorVenta === selectedAsesor.id_empleado;
      }

      // Supervisor/Admin en listado general: las métricas globales cambian
      return true;
    },
    [role, selectedAsesor, ventas],
  );

  // Socket.IO: solo recarga si el evento afecta a este usuario
  useEffect(() => {
    if (!socket) return;

    const onVentaCreada = (venta: any) => {
      if (meAfecta(venta)) {
        if (selectedAsesor) {
          cargarVentasAsesor(selectedAsesor.id_empleado, true);
        } else {
          cargarDatos(true);
        }
      }
    };

    const onVentaActualizada = (venta: any) => {
      if (meAfecta(venta)) {
        if (selectedAsesor) {
          cargarVentasAsesor(selectedAsesor.id_empleado, true);
        } else {
          cargarDatos(true);
        }
      }
    };

    const onVentaEliminada = (venta: any) => {
      if (meAfecta(venta)) {
        if (selectedAsesor) {
          cargarVentasAsesor(selectedAsesor.id_empleado, true);
        } else {
          cargarDatos(true);
        }
      }
    };

    socket.on("comision:creada", onVentaCreada);
    socket.on("comision:actualizada", onVentaActualizada);
    socket.on("comision:eliminada", onVentaEliminada);

    return () => {
      socket.off("comision:creada", onVentaCreada);
      socket.off("comision:actualizada", onVentaActualizada);
      socket.off("comision:eliminada", onVentaEliminada);
    };
  }, [socket, selectedAsesor, cargarDatos, cargarVentasAsesor, meAfecta]);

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

  // Refresh manual silencioso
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
