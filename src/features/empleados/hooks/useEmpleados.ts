import { useState, useEffect, useMemo, useCallback } from "react";
import { io } from "socket.io-client";
import { empleadosService } from "../services/empleadosService";
import type {
  CodigoRegistroDiario,
  Empleado,
  SolicitudRegistroEmpleado,
} from "@/types/empleado.types";

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.majocovisian.es/api";
const BASE_BACKEND = API_URL.replace(/\/api$/, "");

export function useEmpleados() {
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [registrationCode, setRegistrationCode] =
    useState<CodigoRegistroDiario>({
      codigo: "—",
      fecha: "",
      generadoPor: "",
      usos: 0,
      limiteUsos: 25,
      expiraEn: "",
      activo: false,
    });
  const [registrationRequests, setRegistrationRequests] = useState<
    SolicitudRegistroEmpleado[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTipo, setFilterTipo] = useState("all");
  const [filterCargo, setFilterCargo] = useState("all");
  const [filterEstado, setFilterEstado] = useState("all");
  const [dateDesde, setDateDesde] = useState<Date>();
  const [dateHasta, setDateHasta] = useState<Date>();

  const cargarEmpleados = useCallback(async () => {
    try {
      setEmpleados(await empleadosService.getAll());
    } catch (e) {
      console.error("Error cargando empleados:", e);
    }
  }, []);

  const cargarSolicitudes = useCallback(async () => {
    try {
      setRegistrationRequests(await empleadosService.getSolicitudes());
    } catch (e) {
      console.error("Error cargando solicitudes:", e);
    }
  }, []);

  const cargarCodigo = useCallback(async () => {
    try {
      setRegistrationCode(await empleadosService.getCodigo());
    } catch (e) {
      console.error("Error cargando código:", e);
    }
  }, []);

  const cargarTodo = useCallback(async () => {
    setIsLoading(true);
    await Promise.all([cargarEmpleados(), cargarSolicitudes(), cargarCodigo()]);
    setIsLoading(false);
  }, [cargarEmpleados, cargarSolicitudes, cargarCodigo]);

  useEffect(() => {
    cargarTodo();
  }, [cargarTodo]);

  // 🔔 Tiempo real: se refresca cuando el backend emite cambios
  useEffect(() => {
    const socket = io(BASE_BACKEND, { transports: ["websocket"] });
    socket.on("empleados_cambio", () => cargarEmpleados());
    socket.on("solicitudes_cambio", () => {
      cargarSolicitudes();
      cargarCodigo();
    });
    return () => {
      socket.disconnect();
    };
  }, [cargarEmpleados, cargarSolicitudes, cargarCodigo]);

  // ✅ Filtros + ORDEN: activos primero (A→Z) e inactivos al final (A→Z)
  const filteredEmployees = useMemo(() => {
    const list = empleados.filter((employee) => {
      const search = searchTerm.toLowerCase();
      const matchesSearch = [employee.name, employee.email ?? "", employee.role]
        .join(" ")
        .toLowerCase()
        .includes(search);
      if (searchTerm.trim() !== "") return matchesSearch;

      const matchesTipo =
        filterTipo === "all" ||
        employee.type.toLowerCase() === filterTipo.toLowerCase();
      const matchesCargo =
        filterCargo === "all" ||
        employee.role.toLowerCase().includes(filterCargo.toLowerCase());
      const matchesEstado =
        filterEstado === "all" ||
        employee.status.toLowerCase() === filterEstado.toLowerCase();

      const employeeDate = employee.fechaIngreso
        ? new Date(employee.fechaIngreso)
        : null;
      const matchesDesde =
        !dateDesde || !employeeDate || employeeDate >= dateDesde;
      const matchesHasta =
        !dateHasta || !employeeDate || employeeDate <= dateHasta;

      return (
        matchesTipo &&
        matchesCargo &&
        matchesEstado &&
        matchesDesde &&
        matchesHasta
      );
    });

    return list.sort((a, b) => {
      if (a.status === b.status) return a.name.localeCompare(b.name);
      return a.status === "Activo" ? -1 : 1;
    });
  }, [
    empleados,
    searchTerm,
    filterTipo,
    filterCargo,
    filterEstado,
    dateDesde,
    dateHasta,
  ]);

  const resetFilters = () => {
    setSearchTerm("");
    setFilterTipo("all");
    setFilterCargo("all");
    setFilterEstado("all");
    setDateDesde(undefined);
    setDateHasta(undefined);
  };

  const deleteEmpleado = async (id: number) => {
    try {
      await empleadosService.softDelete(id);
      await cargarEmpleados();
    } catch (e) {
      console.error(e);
    }
  };

  // ✅ REACTIVAR un empleado desactivado
  const reactivateEmpleado = async (id: number) => {
    try {
      const emp = await empleadosService.reactivar(id);
      setEmpleados((prev) => prev.map((e) => (e.id === emp.id ? emp : e)));
    } catch (e) {
      console.error(e);
    }
  };

  const addEmpleado = (empleado: Empleado) =>
    setEmpleados((prev) => [empleado, ...prev]);

  const updateEmpleado = (empleado: Empleado) =>
    setEmpleados((prev) =>
      prev.map((e) => (e.id === empleado.id ? empleado : e)),
    );

  const generateRegistrationCode = async () => {
    try {
      setRegistrationCode(await empleadosService.generarCodigo());
    } catch (e) {
      console.error(e);
    }
  };

  // ✅ Al aprobar, registra QUIÉN aprobó (admin o supervisor)
  const approveRegistrationRequest = async (requestId: number) => {
    try {
      const solicitud = registrationRequests.find((r) => r.id === requestId);
      await empleadosService.aprobarSolicitud(requestId);
      if (solicitud?.email) {
        await empleadosService.marcarCreadoPor(solicitud.email).catch(() => { });
      }
      await Promise.all([
        cargarSolicitudes(),
        cargarEmpleados(),
        cargarCodigo(),
      ]);
    } catch (e) {
      console.error(e);
    }
  };

  const rejectRegistrationRequest = async (
    requestId: number,
    observacion = "Rechazado por administración.",
  ) => {
    try {
      await empleadosService.rechazarSolicitud(requestId, observacion);
      await cargarSolicitudes();
    } catch (e) {
      console.error(e);
    }
  };

  const removeRegistrationRequest = async (requestId: number) => {
    try {
      await empleadosService.borrarSolicitud(requestId);
      await cargarSolicitudes();
    } catch (e) {
      console.error(e);
    }
  };

  return {
    empleados,
    filteredEmployees,
    registrationCode,
    registrationRequests,
    isLoading,
    searchTerm,
    setSearchTerm,
    filterTipo,
    setFilterTipo,
    filterCargo,
    setFilterCargo,
    filterEstado,
    setFilterEstado,
    dateDesde,
    setDateDesde,
    dateHasta,
    setDateHasta,
    resetFilters,
    deleteEmpleado,
    reactivateEmpleado,
    addEmpleado,
    updateEmpleado,
    generateRegistrationCode,
    approveRegistrationRequest,
    rejectRegistrationRequest,
    removeRegistrationRequest,
  };
}