import { useState, useEffect, useMemo } from "react";
import { empleadosService } from "../services/empleadosService";
import type { Empleado } from "@/types/empleado.types";

export function useEmpleados() {
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filtros
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTipo, setFilterTipo] = useState<string>("all");
  const [filterCargo, setFilterCargo] = useState<string>("all");
  const [filterArea, setFilterArea] = useState<string>("all");
  const [filterEstado, setFilterEstado] = useState<string>("all");
  const [dateDesde, setDateDesde] = useState<Date>();
  const [dateHasta, setDateHasta] = useState<Date>();

  useEffect(() => {
    const load = async () => {
      // Usar servicio que provee los mocks localmente
      setEmpleados(empleadosService.getMockEmployees());
      setIsLoading(false);
      /*
      // Cuando se integre API real:
      try {
        const { data } = await empleadosService.getAll();
        setEmpleados(data);
      } finally {
        setIsLoading(false);
      }
      */
    };
    load();
  }, []);

  const filteredEmployees = useMemo(() => {
    return empleados.filter((employee) => {
      const matchesSearch = employee.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (searchTerm.trim() !== "") {
        return matchesSearch;
      }

      const matchesTipo = filterTipo === "all" || employee.type.toLowerCase() === filterTipo.toLowerCase();
      const matchesCargo = filterCargo === "all" || employee.role.toLowerCase().includes(filterCargo.toLowerCase());
      const matchesArea = filterArea === "all" || employee.area.toLowerCase().includes(filterArea.toLowerCase());
      const matchesEstado = filterEstado === "all" || employee.status.toLowerCase() === filterEstado.toLowerCase();

      return matchesTipo && matchesCargo && matchesArea && matchesEstado;
    });
  }, [empleados, searchTerm, filterTipo, filterCargo, filterArea, filterEstado]);

  const resetFilters = () => {
    setSearchTerm(''); 
    setFilterTipo('all'); 
    setFilterCargo('all'); 
    setFilterArea('all'); 
    setFilterEstado('all'); 
    setDateDesde(undefined); 
    setDateHasta(undefined);
  };

  const deleteEmpleado = async (id: number) => {
    setEmpleados((prev) => prev.filter((e) => e.id !== id));
    // if (!USE_MOCK) await empleadosService.softDelete(id);
  };

  const addEmpleado = (empleado: Empleado) => {
    setEmpleados((prev) => [empleado, ...prev]);
  };

  const updateEmpleado = (empleado: Empleado) => {
    setEmpleados((prev) => prev.map((e) => (e.id === empleado.id ? empleado : e)));
  };

  return {
    empleados,
    filteredEmployees,
    isLoading,
    searchTerm,
    setSearchTerm,
    filterTipo, setFilterTipo,
    filterCargo, setFilterCargo,
    filterArea, setFilterArea,
    filterEstado, setFilterEstado,
    dateDesde, setDateDesde,
    dateHasta, setDateHasta,
    resetFilters,
    deleteEmpleado,
    addEmpleado,
    updateEmpleado,
  };
}
