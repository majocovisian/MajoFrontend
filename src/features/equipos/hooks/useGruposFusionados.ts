import { useState, useEffect } from "react";
import type { GrupoFusionado, FusionFormInput } from "@/types/equipo.types";
import type { Equipo } from "@/types/equipo.types";

const STORAGE_KEY = "grupos_fusionados";

export function useGruposFusionados(equipos: Equipo[]) {
  const [grupos, setGrupos] = useState<GrupoFusionado[]>(() => {
    // Inicializar directamente desde localStorage (sincrónico, sin efecto)
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return [];
        }
      }
    }
    return [];
  });

  // Guardar grupos cada vez que cambian (esto sí necesita efecto)
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(grupos));
  }, [grupos]);

  // Fusionar equipos de varios supervisores
  const fusionarEquipos = (input: FusionFormInput) => {
    // Buscar los equipos de los supervisores seleccionados
    const equiposSeleccionados = equipos.filter((equipo) =>
      input.supervisoresIds.includes(equipo.supervisor.id)
    );

    if (equiposSeleccionados.length === 0) return null;

    // Recolectar todos los empleados de esos equipos
    const todosEmpleadosIds: number[] = [];
    const equiposOriginales = equiposSeleccionados.map((equipo) => ({
      equipoId: equipo.id,
      equipoNombre: equipo.nombre,
      supervisorId: equipo.supervisor.id,
      supervisorNombre: equipo.supervisor.nombre,
      empleadosIds: equipo.miembros.map((m) => m.id),
    }));

    equiposSeleccionados.forEach((equipo) => {
      todosEmpleadosIds.push(...equipo.miembros.map((m) => m.id));
    });

    const nuevoGrupo: GrupoFusionado = {
      id: `FUS-${Date.now()}`,
      nombre: input.nombre,
      supervisoresIds: input.supervisoresIds,
      equiposOriginales,
      empleadosIds: [...new Set(todosEmpleadosIds)],
      fechaFusion: new Date().toISOString(),
    };

    setGrupos((prev) => [...prev, nuevoGrupo]);
    return nuevoGrupo;
  };

  // Eliminar un grupo fusionado
  const eliminarGrupo = (grupoId: string) => {
    setGrupos((prev) => prev.filter((g) => g.id !== grupoId));
  };

  // Obtener empleados de un grupo fusionado con su origen
  const getEmpleadosConOrigen = (grupo: GrupoFusionado) => {
    const mapaOrigen = new Map<number, string>();
    
    grupo.equiposOriginales.forEach((equipo) => {
      equipo.empleadosIds.forEach((empleadoId) => {
        mapaOrigen.set(empleadoId, equipo.equipoNombre);
      });
    });

    return mapaOrigen;
  };

  // Verificar si un empleado está en algún grupo fusionado
  const getGrupoDeEmpleado = (empleadoId: number): GrupoFusionado | undefined => {
    return grupos.find((grupo) => grupo.empleadosIds.includes(empleadoId));
  };

  return {
    grupos,
    fusionarEquipos,
    eliminarGrupo,
    getEmpleadosConOrigen,
    getGrupoDeEmpleado,
  };
}