import { useMemo, useState, useEffect } from "react";
import { equiposService } from "../services/equiposService";
import type { EmpleadoEquipo, Equipo, EquipoFormInput, TableDataBySupervisor, GrupoFusionado, FusionFormInput } from "@/types/equipo.types";

export interface MergeHistoryEntry {
  from: string;
  to: string;
  empIds: number[];
  empNames: string[];
}

export function useEquipos() {
  const [equipos, setEquipos] = useState<Equipo[]>(() => equiposService.getEquiposSnapshot());
  const [gruposFusionados, setGruposFusionados] = useState<GrupoFusionado[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("grupos_fusionados");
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
  
  const supervisoresEquipo = equiposService.getSupervisoresEquipo();
  const empleadosPool = equiposService.getEmpleadosPool();
  const campanias = equiposService.getMockCampanias();

  const [searchTerm, setSearchTerm] = useState("");
  const [campaniaFilter, setCampaniaFilter] = useState("todas");
  const [estadoFilter, setEstadoFilter] = useState("todos");

  useEffect(() => {
    localStorage.setItem("grupos_fusionados", JSON.stringify(gruposFusionados));
  }, [gruposFusionados]);

  const filteredEquipos = useMemo(() => {
    return equipos.filter((equipo) => {
      const term = searchTerm.toLowerCase();
      const matchesSearch =
        equipo.nombre.toLowerCase().includes(term) ||
        equipo.codigo.toLowerCase().includes(term) ||
        equipo.supervisor.nombre.toLowerCase().includes(term);
      const matchesCampania = campaniaFilter === "todas" || equipo.campania === campaniaFilter;
      const matchesEstado = estadoFilter === "todos" || equipo.estado === estadoFilter;
      return matchesSearch && matchesCampania && matchesEstado;
    });
  }, [campaniaFilter, equipos, estadoFilter, searchTerm]);

  const createEquipo = (input: EquipoFormInput) => {
    setEquipos((prev) => [equiposService.buildEquipo(input), ...prev]);
  };

  const updateEquipo = (id: string, input: EquipoFormInput) => {
    setEquipos((prev) =>
      prev.map((equipo) => {
        if (equipo.id !== id) return equipo;
        const supervisor = supervisoresEquipo.find((item) => item.id === input.supervisorId) ?? equipo.supervisor;
        return {
          ...equipo,
          ...input,
          supervisor,
          miembros: empleadosPool.filter((empleado) => input.miembroIds.includes(empleado.id)),
        };
      })
    );
  };

  const deleteEquipo = (id: string) => {
    setEquipos((prev) => prev.filter((equipo) => equipo.id !== id));
  };

  const fusionarEquipos = (input: FusionFormInput) => {
    const equiposSeleccionados = equipos.filter((equipo) =>
      input.supervisoresIds.includes(equipo.supervisor.id)
    );

    if (equiposSeleccionados.length < 2) return null;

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

    setGruposFusionados((prev) => [...prev, nuevoGrupo]);
    return nuevoGrupo;
  };

  const eliminarGrupoFusionado = (grupoId: string) => {
    setGruposFusionados((prev) => prev.filter((g) => g.id !== grupoId));
  };

  const getOrigenEmpleado = (empleadoId: number): string | null => {
    for (const grupo of gruposFusionados) {
      for (const equipo of grupo.equiposOriginales) {
        if (equipo.empleadosIds.includes(empleadoId)) {
          return equipo.equipoNombre;
        }
      }
    }
    return null;
  };

  // 👇 NUEVAS FUNCIONES PARA EDITAR GRUPOS FUSIONADOS
  const editarGrupoFusionado = (grupoId: string, nuevoNombre: string, supervisoresIds: string[]) => {
    setGruposFusionados((prev) =>
      prev.map((grupo) => {
        if (grupo.id !== grupoId) return grupo;
        
        // Reconstruir equipos originales con los nuevos supervisores
        const equiposSeleccionados = equipos.filter((equipo) =>
          supervisoresIds.includes(equipo.supervisor.id)
        );
        
        const equiposOriginales = equiposSeleccionados.map((equipo) => ({
          equipoId: equipo.id,
          equipoNombre: equipo.nombre,
          supervisorId: equipo.supervisor.id,
          supervisorNombre: equipo.supervisor.nombre,
          empleadosIds: equipo.miembros.map((m) => m.id),
        }));
        
        const todosEmpleadosIds: number[] = [];
        equiposSeleccionados.forEach((equipo) => {
          todosEmpleadosIds.push(...equipo.miembros.map((m) => m.id));
        });
        
        return {
          ...grupo,
          nombre: nuevoNombre,
          supervisoresIds,
          equiposOriginales,
          empleadosIds: [...new Set(todosEmpleadosIds)],
          fechaFusion: new Date().toISOString(),
        };
      })
    );
  };

  const eliminarEquipoDelGrupo = (grupoId: string, equipoId: string) => {
  setGruposFusionados((prev) =>
    prev
      .map((grupo) => {
        if (grupo.id !== grupoId) return grupo;
        
        const nuevosEquiposOriginales = grupo.equiposOriginales.filter(
          (eq) => eq.equipoId !== equipoId
        );
        
        // Si no quedan equipos, eliminar el grupo
        if (nuevosEquiposOriginales.length === 0) {
          return null;
        }
        
        const nuevosSupervisoresIds = nuevosEquiposOriginales.map((eq) => eq.supervisorId);
        
        const nuevosEmpleadosIds: number[] = [];
        nuevosEquiposOriginales.forEach((eq) => {
          nuevosEmpleadosIds.push(...eq.empleadosIds);
        });
        
        return {
          ...grupo,
          supervisoresIds: nuevosSupervisoresIds,
          equiposOriginales: nuevosEquiposOriginales,
          empleadosIds: [...new Set(nuevosEmpleadosIds)],
        };
      })
      .filter((g): g is GrupoFusionado => g !== null) // Filtrar grupos eliminados
  );
};

  return {
    equipos,
    filteredEquipos,
    supervisoresEquipo,
    empleadosPool,
    campanias,
    searchTerm,
    setSearchTerm,
    campaniaFilter,
    setCampaniaFilter,
    estadoFilter,
    setEstadoFilter,
    createEquipo,
    updateEquipo,
    deleteEquipo,
    fusionarEquipos,
    gruposFusionados,
    eliminarGrupoFusionado,
    getOrigenEmpleado,
    editarGrupoFusionado,
    eliminarEquipoDelGrupo,
  };
}

export type { EmpleadoEquipo, TableDataBySupervisor };