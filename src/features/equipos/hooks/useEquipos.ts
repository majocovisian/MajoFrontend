import { useState, useMemo } from "react";
import { equiposService } from "../services/equiposService";
import type { EmpleadoEquipo, TableDataBySupervisor } from "@/types/equipo.types";

export interface MergeHistoryEntry {
  from: string;
  to: string;
  empIds: number[];
  empNames: string[];
}

export function useEquipos() {
  const [data, setData] = useState<TableDataBySupervisor>(equiposService.getMockTableData());
  const supervisores = equiposService.getMockSupervisores();

  const [selectedSupervisor, setSelectedSupervisor] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("todos");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const [mergeHistory, setMergeHistory] = useState<MergeHistoryEntry[]>([]);

  const filteredData = useMemo(() => {
    let rows: EmpleadoEquipo[] = [];
    if (selectedSupervisor === "todos_supervisores") {
      rows = Object.values(data).flat();
    } else if (selectedSupervisor) {
      rows = data[selectedSupervisor] || [];
    }
    if (statusFilter === "asignados") rows = rows.filter(e => e.status === "asignar" || e.status === "otro_equipo");
    else if (statusFilter === "no_asignados") rows = rows.filter(e => e.status === "designar");
    if (searchTerm) rows = rows.filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase()));
    return rows;
  }, [selectedSupervisor, statusFilter, searchTerm, data]);

  const updateEmployee = (updated: Partial<EmpleadoEquipo> & { id: number }) => {
    setData(prev => {
      const copy = { ...prev };
      copy[selectedSupervisor] = copy[selectedSupervisor].map(e =>
        e.id === updated.id ? { ...e, ...updated } : e
      );
      return copy;
    });
  };

  const deleteEmployee = (empId: number) => {
    setData(prev => {
      const copy = { ...prev };
      copy[selectedSupervisor] = copy[selectedSupervisor].filter(e => e.id !== empId);
      return copy;
    });
  };

  const changeSupervisor = (empId: number, newSup: string) => {
    setData(prev => {
      const copy: Record<string, EmpleadoEquipo[]> = {};
      for (const key in prev) copy[key] = [...prev[key]];
      const emp = copy[selectedSupervisor].find(e => e.id === empId);
      if (!emp) return prev;
      copy[selectedSupervisor] = copy[selectedSupervisor].filter(e => e.id !== empId);
      copy[newSup] = [...(copy[newSup] || []), { ...emp, supervisor: newSup }];
      return copy;
    });
  };

  const mergeTeams = (from: string, to: string, empIds: number[]) => {
    const empNames = (data[from] || []).filter(e => empIds.includes(e.id)).map(e => e.name);
    setData(prev => {
      const copy: Record<string, EmpleadoEquipo[]> = {};
      for (const key in prev) copy[key] = [...prev[key]];
      const empsToMove = copy[from].filter(e => empIds.includes(e.id));
      copy[from] = copy[from].filter(e => !empIds.includes(e.id));
      copy[to] = [...copy[to], ...empsToMove.map(e => ({ ...e, supervisor: to }))];
      return copy;
    });
    setMergeHistory(prev => [...prev, { from, to, empIds, empNames }]);
  };

  const undoMerge = (index?: number) => {
    const idx = index !== undefined ? index : mergeHistory.length - 1;
    const entry = mergeHistory[idx];
    if (!entry) return;
    setData(prev => {
      const copy: Record<string, EmpleadoEquipo[]> = {};
      for (const key in prev) copy[key] = [...prev[key]];
      const empsToReturn = copy[entry.to].filter(e => entry.empIds.includes(e.id));
      copy[entry.to] = copy[entry.to].filter(e => !entry.empIds.includes(e.id));
      copy[entry.from] = [...copy[entry.from], ...empsToReturn.map(e => ({ ...e, supervisor: entry.from }))];
      return copy;
    });
    setMergeHistory(prev => prev.filter((_, i) => i !== idx));
  };

  return {
    data,
    supervisores,
    filteredData,
    selectedSupervisor,
    setSelectedSupervisor,
    statusFilter,
    setStatusFilter,
    searchTerm,
    setSearchTerm,
    mergeHistory,
    updateEmployee,
    deleteEmployee,
    changeSupervisor,
    mergeTeams,
    undoMerge,
  };
}
