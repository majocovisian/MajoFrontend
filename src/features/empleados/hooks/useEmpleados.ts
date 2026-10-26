import { useState, useEffect, useMemo, useCallback } from "react";
import { getSocketEmpleados, offReconnect } from "@/lib/socket";
import { empleadosService } from "../services/empleadosService";
import type {
  CodigoRegistroDiario,
  Empleado,
  SolicitudRegistroEmpleado,
} from "@/types/empleado.types";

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

  useEffect(() => {
    const onReconnect = () => cargarTodo();
    const socket = getSocketEmpleados(onReconnect);
    if (!socket) return;

    const handleSolicitudCambio = () => {
      cargarSolicitudes();
      cargarCodigo();
    };

    socket.on("empleados_cambio", () => cargarEmpleados());
    socket.on("solicitudes_cambio", handleSolicitudCambio);
    socket.on("solicitud_nueva", handleSolicitudCambio);

    const handleFotoActualizada = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (!detail?.id) return;
      setEmpleados((prev) =>
        prev.map((emp) => {
          if (String(emp.id) === String(detail.id)) {
            return {
              ...emp,
              photo: detail.url_foto_perfil !== undefined ? (detail.url_foto_perfil || "") : emp.photo,
              ...(detail.nombres && detail.apellidos
                ? { name: `${detail.nombres} ${detail.apellidos}`.trim() }
                : {}),
            };
          }
          return emp;
        })
      );
    };

    window.addEventListener("majo:foto-actualizada", handleFotoActualizada);

    return () => {
      socket.off("empleados_cambio");
      socket.off("solicitudes_cambio", handleSolicitudCambio);
      socket.off("solicitud_nueva", handleSolicitudCambio);
      window.removeEventListener("majo:foto-actualizada", handleFotoActualizada);
      offReconnect("empleados", onReconnect);
    };
  }, [cargarEmpleados, cargarSolicitudes, cargarCodigo, cargarTodo]);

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
      const normRole = (employee.role || "").replace(/_/g, " ").trim().toLowerCase();
      const normFilter = (filterCargo || "").replace(/_/g, " ").trim().toLowerCase();
      const matchesCargo =
        filterCargo === "all" || normRole === normFilter;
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

  const approveRegistrationRequest = async (requestId: number) => {
    try {
      const solicitud = registrationRequests.find((r) => r.id === requestId);
      await empleadosService.aprobarSolicitud(requestId);
      if (solicitud?.email) {
        await empleadosService.marcarCreadoPor(solicitud.email).catch(() => {});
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