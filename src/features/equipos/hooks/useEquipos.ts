import { useMemo, useState } from "react";
import { equiposService } from "../services/equiposService";
import type { EmpleadoEquipo, Equipo, EquipoFormInput, TableDataBySupervisor } from "@/types/equipo.types";

export interface MergeHistoryEntry {
  from: string;
  to: string;
  empIds: number[];
  empNames: string[];
}

export function useEquipos() {
  const [equipos, setEquipos] = useState<Equipo[]>(() => equiposService.getEquiposSnapshot());
  const supervisoresEquipo = equiposService.getSupervisoresEquipo();
  const empleadosPool = equiposService.getEmpleadosPool();
  const campanias = equiposService.getMockCampanias();

  const [searchTerm, setSearchTerm] = useState("");
  const [campaniaFilter, setCampaniaFilter] = useState("todas");
  const [estadoFilter, setEstadoFilter] = useState("todos");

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
  };
}

// Legacy exports kept for old modal/table components that may still be imported elsewhere.
export type { EmpleadoEquipo, TableDataBySupervisor };
