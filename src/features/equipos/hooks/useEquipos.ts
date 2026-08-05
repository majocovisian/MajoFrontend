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

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [eqs, grps, sups, emps, camps] = await Promise.all([
        equiposService.getEquipos(),
        equiposService.getGruposFusionados(),
        equiposService.getSupervisores(),
        equiposService.getEmpleadosDisponibles(),
        equiposService.getCampanias(),
      ]);

      setEquipos(Array.isArray(eqs) ? eqs : []);
      setGruposFusionados(Array.isArray(grps) ? grps : []);
      setSupervisores(Array.isArray(sups) ? sups : []);
      setEmpleadosPool(Array.isArray(emps) ? emps : []);
      setCampanias(Array.isArray(camps) ? camps : []);
    } catch (error) {
      console.error("Error cargando datos de equipos:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredEquipos = useMemo(() => {
    return equipos.filter((equipo) => {
      const term = searchTerm.toLowerCase();
      const matchesSearch =
        equipo.nombre.toLowerCase().includes(term) ||
        (equipo.codigo || "").toLowerCase().includes(term) ||
        (equipo.supervisor?.nombre || "").toLowerCase().includes(term);
      const matchesCampania =
        campaniaFilter === "todas" || equipo.campania === campaniaFilter;
      const matchesEstado =
        estadoFilter === "todos" || equipo.estado === estadoFilter;
      return matchesSearch && matchesCampania && matchesEstado;
    });
  }, [equipos, searchTerm, campaniaFilter, estadoFilter]);

  // ─── ACCIONES CRUD ──────────────────────────────────────

  const createEquipo = useCallback(async (input: EquipoFormInput) => {
    const nuevo = await equiposService.createEquipo(input);
    setEquipos((prev) => [nuevo, ...prev]);
    // Recargar empleados para que reflejen el equipoActual
    const emps = await equiposService.getEmpleadosDisponibles();
    setEmpleadosPool(Array.isArray(emps) ? emps : []);
    return nuevo;
  }, []);

  const updateEquipo = useCallback(
    async (id: string, input: Partial<EquipoFormInput>) => {
      const updated = await equiposService.updateEquipo(id, input);
      setEquipos((prev) => prev.map((e) => (e.id === id ? updated : e)));
      // Recargar empleados para que reflejen el equipoActual
      const emps = await equiposService.getEmpleadosDisponibles();
      setEmpleadosPool(Array.isArray(emps) ? emps : []);
      return updated;
    },
    [],
  );

  const deleteEquipo = useCallback(async (id: string) => {
    await equiposService.deleteEquipo(id);
    setEquipos((prev) => prev.filter((e) => e.id !== id));
    const emps = await equiposService.getEmpleadosDisponibles();
    setEmpleadosPool(Array.isArray(emps) ? emps : []);
  }, []);

  // ─── FUSIÓN ─────────────────────────────────────────────

  const fusionarEquipos = useCallback(
    async (nombre: string, equipoIds: string[]) => {
      const grupo = await equiposService.fusionarEquipos({ nombre, equipoIds });
      setGruposFusionados((prev) => [...prev, grupo]);
      const eqs = await equiposService.getEquipos();
      setEquipos(Array.isArray(eqs) ? eqs : []);
      return grupo;
    },
    [],
  );

  const editarGrupoFusionado = useCallback(
    async (
      id: string,
      data: {
        nombre?: string;
        agregarEquipos?: { equipoId: string; supervisorId: string }[];
        quitarEquipos?: string[];
      },
    ) => {
      const updated = await equiposService.editarGrupoFusionado(id, data);
      setGruposFusionados((prev) =>
        prev.map((g) => (g.id === id ? updated : g)),
      );
      // Recargar equipos
      const eqs = await equiposService.getEquipos();
      setEquipos(Array.isArray(eqs) ? eqs : []);
      return updated;
    },
    [],
  );

  const eliminarEquipoDelGrupo = useCallback(
    async (grupoId: string, equipoId: string) => {
      await equiposService.eliminarEquipoDelGrupo(grupoId, equipoId);
      // Recargar todo
      const [grps, eqs] = await Promise.all([
        equiposService.getGruposFusionados(),
        equiposService.getEquipos(),
      ]);
      setGruposFusionados(Array.isArray(grps) ? grps : []);
      setEquipos(Array.isArray(eqs) ? eqs : []);
    },
    [],
  );

  const eliminarGrupoFusionado = useCallback(async (id: string) => {
    await equiposService.eliminarGrupoFusionado(id);
    setGruposFusionados((prev) => prev.filter((g) => g.id !== id));
    // Recargar equipos porque su estado se restaura
    const eqs = await equiposService.getEquipos();
    setEquipos(Array.isArray(eqs) ? eqs : []);
  }, []);

  // ─── HELPERS ────────────────────────────────────────────

  const getOrigenEmpleado = useCallback(
    (empleadoId: number): string | null => {
      for (const grupo of gruposFusionados) {
        for (const eq of grupo.equiposOriginales || []) {
          if ((eq.empleadosIds || []).includes(empleadoId))
            return eq.equipoNombre;
        }
      }
      return null;
    },
    [gruposFusionados],
  );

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
    editarGrupoFusionado,
    eliminarEquipoDelGrupo,
    eliminarGrupoFusionado,
    getOrigenEmpleado,
    refetch: fetchData,
  };
}
