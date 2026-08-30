import { useState, useEffect, useMemo, useCallback } from "react";
import { equiposService } from "../services/equiposService";
import { useEquiposSocket } from "./useEquiposSocket";
import type {
  Equipo,
  GrupoFusionado,
  SupervisorEquipo,
  MiembroEquipoDetalle,
  EquipoFormInput,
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
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [estadoFilter, setEstadoFilter] = useState("todos");

  const fetchData = useCallback(async (silencioso = false) => {
    try {
      if (!silencioso) setIsLoading(true);
      const [eqs, grps, sups, emps] = await Promise.all([
        equiposService.getEquipos(),
        equiposService.getGruposFusionados(),
        equiposService.getSupervisores(),
        equiposService.getEmpleadosDisponibles(),
      ]);
      setEquipos(Array.isArray(eqs) ? eqs : []);
      setGruposFusionados(Array.isArray(grps) ? grps : []);
      setSupervisores(Array.isArray(sups) ? sups : []);
      setEmpleadosPool(Array.isArray(emps) ? emps : []);
    } catch (error) {
      console.error("Error cargando datos de equipos:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(false);
  }, [fetchData]);

  useEquiposSocket(() => {
    fetchData(true);
  });

  const filteredEquipos = useMemo(() => {
    return equipos.filter((equipo) => {
      const term = searchTerm.toLowerCase();
      const matchesSearch =
        equipo.nombre.toLowerCase().includes(term) ||
        (equipo.codigo || "").toLowerCase().includes(term) ||
        (equipo.supervisor?.nombre || "").toLowerCase().includes(term);
      const matchesEstado =
        estadoFilter === "todos" || equipo.estado === estadoFilter;
      return matchesSearch && matchesEstado;
    });
  }, [equipos, searchTerm, estadoFilter]);

  const createEquipo = useCallback(async (input: EquipoFormInput) => {
    const nuevo = await equiposService.createEquipo(input);
    setEquipos((prev) => [nuevo, ...prev]);
    const emps = await equiposService.getEmpleadosDisponibles();
    setEmpleadosPool(Array.isArray(emps) ? emps : []);
    return nuevo;
  }, []);

  const updateEquipo = useCallback(
    async (id: string, input: Partial<EquipoFormInput>) => {
      const updated = await equiposService.updateEquipo(id, input);
      setEquipos((prev) => prev.map((e) => (e.id === id ? updated : e)));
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
      const eqs = await equiposService.getEquipos();
      setEquipos(Array.isArray(eqs) ? eqs : []);
      return updated;
    },
    [],
  );

  const eliminarEquipoDelGrupo = useCallback(
    async (grupoId: string, equipoId: string) => {
      await equiposService.eliminarEquipoDelGrupo(grupoId, equipoId);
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
    const eqs = await equiposService.getEquipos();
    setEquipos(Array.isArray(eqs) ? eqs : []);
  }, []);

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
    isLoading,
    searchTerm,
    setSearchTerm,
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
