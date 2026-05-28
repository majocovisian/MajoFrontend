import { useState, useEffect, useMemo } from "react";
import { empleadosService } from "../services/empleadosService";
import type { CodigoRegistroDiario, Empleado, SolicitudRegistroEmpleado } from "@/types/empleado.types";

function getNextEmployeeCode(items: Empleado[]) {
  const max = items.reduce((current, item) => {
    const numeric = Number((item.codigoEmpleado ?? "").replace(/\D/g, ""));
    return Number.isFinite(numeric) ? Math.max(current, numeric) : current;
  }, 0);
  return `MC-${String(max + 1).padStart(3, "0")}`;
}

function buildEmployeeFromRequest(request: SolicitudRegistroEmpleado, employees: Empleado[]): Empleado {
  return {
    id: Date.now(),
    name: `${request.nombres} ${request.apellidos}`.trim(),
    type: "Empleado",
    role: request.cargoSolicitado,
    area: request.areaSolicitada,
    status: "Activo",
    horario: request.horarioSolicitado,
    photo: "",
    codigoEmpleado: getNextEmployeeCode(employees),
    fechaIngreso: new Date().toISOString().slice(0, 10),
    origenRegistro: "auto_registro",
    usuarioRed: request.email.split("@")[0],
    email: request.email,
    telefono: request.telefono,
  };
}

export function useEmpleados() {
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [registrationCode, setRegistrationCode] = useState<CodigoRegistroDiario>(() => empleadosService.getMockRegistrationCode());
  const [registrationRequests, setRegistrationRequests] = useState<SolicitudRegistroEmpleado[]>(() => empleadosService.getMockRegistrationRequests());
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
      const search = searchTerm.toLowerCase();
      const matchesSearch = [
        employee.name,
        employee.codigoEmpleado ?? "",
        employee.email ?? "",
        employee.role,
        employee.area,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search);
      
      if (searchTerm.trim() !== "") {
        return matchesSearch;
      }

      const matchesTipo = filterTipo === "all" || employee.type.toLowerCase() === filterTipo.toLowerCase();
      const matchesCargo = filterCargo === "all" || employee.role.toLowerCase().includes(filterCargo.toLowerCase());
      const matchesArea = filterArea === "all" || employee.area.toLowerCase().includes(filterArea.toLowerCase());
      const matchesEstado = filterEstado === "all" || employee.status.toLowerCase() === filterEstado.toLowerCase();
      const employeeDate = employee.fechaIngreso ? new Date(employee.fechaIngreso) : null;
      const matchesDesde = !dateDesde || !employeeDate || employeeDate >= dateDesde;
      const matchesHasta = !dateHasta || !employeeDate || employeeDate <= dateHasta;

      return matchesTipo && matchesCargo && matchesArea && matchesEstado && matchesDesde && matchesHasta;
    });
  }, [empleados, searchTerm, filterTipo, filterCargo, filterArea, filterEstado, dateDesde, dateHasta]);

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
    setEmpleados((prev) => [
      {
        ...empleado,
        codigoEmpleado: empleado.codigoEmpleado ?? getNextEmployeeCode(prev),
        fechaIngreso: empleado.fechaIngreso ?? new Date().toISOString().slice(0, 10),
        origenRegistro: empleado.origenRegistro ?? "admin",
      },
      ...prev,
    ]);
  };

  const updateEmpleado = (empleado: Empleado) => {
    setEmpleados((prev) => prev.map((e) => (e.id === empleado.id ? empleado : e)));
  };

  const generateRegistrationCode = () => {
    setRegistrationCode(empleadosService.buildDailyRegistrationCode("Administrador"));
  };

  const approveRegistrationRequest = (requestId: number) => {
    const request = registrationRequests.find((item) => item.id === requestId);
    if (!request) return;

    setEmpleados((prev) => [buildEmployeeFromRequest(request, prev), ...prev]);
    setRegistrationCode((prev) => ({ ...prev, usos: prev.usos + 1 }));
    setRegistrationRequests((prev) => prev.filter((item) => item.id !== requestId));
  };

  const rejectRegistrationRequest = (requestId: number, observacion = "Rechazado por administración.") => {
    setRegistrationRequests((prev) =>
      prev.map((item) => (item.id === requestId ? { ...item, estado: "Rechazado", observacion } : item))
    );
  };

  const removeRegistrationRequest = (requestId: number) => {
    setRegistrationRequests((prev) => prev.filter((item) => item.id !== requestId));
  };

  return {
    empleados,
    filteredEmployees,
    registrationCode,
    registrationRequests,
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
    generateRegistrationCode,
    approveRegistrationRequest,
    rejectRegistrationRequest,
    removeRegistrationRequest,
  };
}
