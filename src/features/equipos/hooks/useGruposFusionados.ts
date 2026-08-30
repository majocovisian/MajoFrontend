import { useState, useEffect, useCallback } from "react";
import { equiposService } from "../services/equiposService";
import { useEquiposSocket } from "./useEquiposSocket";
import type {
  GrupoFusionado,
  FusionFormInput,
  Equipo,
} from "@/types/equipo.types";

export function useGruposFusionados(equipos: Equipo[]) {
  const [grupos, setGrupos] = useState<GrupoFusionado[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const cargarGrupos = useCallback(async (silencioso = false) => {
    try {
      if (!silencioso) setIsLoading(true);
      const data = await equiposService.getGruposFusionados();
      setGrupos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error cargando grupos fusionados:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarGrupos(false);
  }, [cargarGrupos]);

  useEquiposSocket(() => {
    cargarGrupos(true);
  });

  const fusionarEquipos = useCallback(async (input: FusionFormInput) => {
    try {
      const nuevoGrupo = await equiposService.fusionarEquipos(input);
      return nuevoGrupo;
    } catch (error) {
      console.error("Error fusionando equipos:", error);
      throw error;
    }
  }, []);

  const eliminarGrupo = useCallback(async (grupoId: string) => {
    try {
      await equiposService.eliminarGrupoFusionado(grupoId);
      setGrupos((prev) => prev.filter((g) => g.id !== grupoId));
    } catch (error) {
      console.error("Error eliminando grupo:", error);
      throw error;
    }
  }, []);

  const getEmpleadosConOrigen = useCallback((grupo: GrupoFusionado) => {
    const mapaOrigen = new Map<number, string>();
    grupo.equiposOriginales.forEach((equipo) => {
      equipo.empleadosIds.forEach((empleadoId) => {
        mapaOrigen.set(empleadoId, equipo.equipoNombre);
      });
    });
    return mapaOrigen;
  }, []);

  const getGrupoDeEmpleado = useCallback(
    (empleadoId: number): GrupoFusionado | undefined => {
      return grupos.find((grupo) => grupo.empleadosIds.includes(empleadoId));
    },
    [grupos],
  );

  return {
    grupos,
    isLoading,
    fusionarEquipos,
    eliminarGrupo,
    getEmpleadosConOrigen,
    getGrupoDeEmpleado,
    refetch: cargarGrupos,
  };
}
