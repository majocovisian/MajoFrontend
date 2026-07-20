// src/features/equipos/hooks/useEquipos.ts
import { useState, useEffect, useMemo, useCallback } from "react";
import { equiposService } from "../services/equiposService";
import type {
  Equipo,
  GrupoFusionado,
  SupervisorEquipo,
  MiembroEquipoDetalle,
  EquipoFormInput,
  FusionFormInput,
} from "@/types/equipo.types";

export function useEquipos() {
  // Estados principales
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [gruposFusionados, setGruposFusionados] = useState<GrupoFusionado[]>(
    [],
  );

  const [supervisores, setSupervisores] = useState<SupervisorEquipo[]>([]);
  const [empleadosPool, setEmpleadosPool] = useState<MiembroEquipoDetalle[]>(
    [],
  );
  const [campanias, setCampanias] = useState<string[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [campaniaFilter, setCampaniaFilter] = useState("todas");
  const [estadoFilter, setEstadoFilter] = useState("todos");

  // CARGA INICIAL UNIFICADA
  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        const [eqs, grps, sups, emps, camps] = await Promise.all([
          equiposService.getEquipos(),
          equiposService.getGruposFusionados(),
          equiposService.getSupervisores(),
          equiposService.getEmpleadosDisponibles(),
          equiposService.getCampanias(),
        ]);

        console.log("DEBUG CAMPAÑAS:", camps); // Debería ser ["Vodafone", ...]
        console.log("DEBUG SUPERVISORES:", sups); // Debería ser [{id: "1", nombre: "..."}, ...]
        console.log("DEBUG EMPLEADOS:", emps);
        setEquipos(Array.isArray(eqs) ? eqs : []);
        setGruposFusionados(Array.isArray(grps) ? grps : []);
        setSupervisores(Array.isArray(sups) ? sups : []);
        setEmpleadosPool(Array.isArray(emps) ? emps : []);
        setCampanias(Array.isArray(camps) ? camps : []);
      } catch (error) {
        console.error("Error cargando datos:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  // FILTRADO OPTIMIZADO
  const filteredEquipos = useMemo(() => {
    return equipos.filter((equipo) => {
      const term = searchTerm.toLowerCase();
      const matchesSearch = equipo.nombre.toLowerCase().includes(term);
      const matchesCampania =
        campaniaFilter === "todas" || equipo.campania === campaniaFilter;
      const matchesEstado =
        estadoFilter === "todos" || equipo.estado === estadoFilter;
      return matchesSearch && matchesCampania && matchesEstado;
    });
  }, [equipos, searchTerm, campaniaFilter, estadoFilter]);

  // ACCIONES CRUD
  const createEquipo = useCallback(async (input: EquipoFormInput) => {
    const nuevo = await equiposService.createEquipo(input);
    setEquipos((prev) => [nuevo, ...prev]);
  }, []);

  const updateEquipo = useCallback(
    async (id: string, input: EquipoFormInput) => {
      const updated = await equiposService.updateEquipo(id, input);
      setEquipos((prev) => prev.map((e) => (e.id === id ? updated : e)));
    },
    [],
  );

  const deleteEquipo = useCallback(async (id: string) => {
    await equiposService.deleteEquipo(id);
    setEquipos((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const fusionarEquipos = useCallback(async (input: FusionFormInput) => {
    const grupo = await equiposService.fusionarEquipos(input);
    setGruposFusionados((prev) => [...prev, grupo]);
  }, []);

  const eliminarGrupoFusionado = useCallback(async (id: string) => {
    await equiposService.eliminarGrupoFusionado(id);
    setGruposFusionados((prev) => prev.filter((g) => g.id !== id));
  }, []);

  // Helpers
  const getOrigenEmpleado = (empleadoId: number): string | null => {
    for (const grupo of gruposFusionados) {
      for (const eq of grupo.equiposOriginales || []) {
        if ((eq.empleadosIds || []).includes(empleadoId))
          return eq.equipoNombre;
      }
    }
    return null;
  };

  return {
    equipos,
    filteredEquipos,
    gruposFusionados,
    supervisores,
    empleadosPool,
    campanias,
    isLoading,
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
    eliminarGrupoFusionado,
    getOrigenEmpleado,
  };
}
