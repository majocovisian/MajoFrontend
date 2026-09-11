import { useState, useMemo, useEffect, useCallback } from "react";
import { io } from "socket.io-client";
import { toast } from "sonner";
import { facturasService, urlFactura } from "../services/facturasService"; // ✅ Quitamos BASE_BACKEND de aquí
import { BACKEND_URL } from "@/lib/config"; // ✅ NUEVO: Importamos la URL centralizada
import type { Factura } from "@/types/factura.types";

export function useFacturas() {
  const [facturas, setFacturas] = useState<Factura[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroMes, setFiltroMes] = useState("todos");
  const [filtroRol, setFiltroRol] = useState("todos");
  const [filtroEstado, setFiltroEstado] = useState("todos");

  const cargar = useCallback(async () => {
    try {
      const data = await facturasService.getFacturas();
      setFacturas(data);
    } catch (error) {
      console.error("Error cargando facturas:", error);
      toast.error("No se pudieron cargar las facturas");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Carga inicial + tiempo real
  useEffect(() => {
    cargar();
    // ✅ Usamos BACKEND_URL en lugar de BASE_BACKEND
    const socket = io(BACKEND_URL, { transports: ["websocket"] });
    socket.on("factura_actualizada", (payload: any) => {
      const mensaje = payload?.message || "Actualización de factura";
      toast.info(mensaje);
      cargar();
    });
    return () => {
      socket.disconnect();
    };
  }, [cargar]);

  const listaMeses = useMemo(
    () => ["todos", ...Array.from(new Set(facturas.map((f) => f.mes)))],
    [facturas],
  );
  const listaRoles = useMemo(
    () => ["todos", ...Array.from(new Set(facturas.map((f) => f.rol)))],
    [facturas],
  );
  const listaEstados = useMemo(
    () => ["todos", ...Array.from(new Set(facturas.map((f) => f.estado)))],
    [facturas],
  );

  const facturasFiltradas = useMemo(() => {
    return facturas.filter((f) => {
      const query = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !query ||
        [f.empleado, f.ruc, f.rol, f.area, f.periodo, f.fileName ?? " "]
          .join(" ")
          .toLowerCase()
          .includes(query);
      const matchesMes = filtroMes === "todos" || f.mes === filtroMes;
      const matchesRol = filtroRol === "todos" || f.rol === filtroRol;
      const matchesEstado =
        filtroEstado === "todos" || f.estado === filtroEstado;
      return matchesSearch && matchesMes && matchesRol && matchesEstado;
    });
  }, [facturas, searchTerm, filtroMes, filtroRol, filtroEstado]);

  const kpis = useMemo(() => {
    const subidas = facturas.filter(
      (f) => f.estado === "Subida" || f.estado === "Reemplazada",
    ).length;
    const pendientes = facturas.filter((f) => f.estado === "Pendiente").length;
    const reemplazadas = facturas.filter(
      (f) => f.estado === "Reemplazada",
    ).length;
    return {
      total: facturas.length,
      subidas,
      pendientes,
      reemplazadas,
    };
  }, [facturas]);

  const updateFacturaFile = async (id: number, file: File) => {
    const f = facturas.find((x) => x.id === id);
    if (!f) return;
    try {
      await facturasService.subirFactura(f.trabajadorId, f.mes, f.periodo, file);
      toast.success(
        f.fileUrl
          ? "Factura reemplazada correctamente"
          : "Factura subida y notificada al empleado",
      );
      await cargar();
    } catch (error) {
      console.error("Error al subir factura:", error);
      toast.error("No se pudo subir la factura");
    }
  };

  const removeFactura = async (id: number) => {
    const f = facturas.find((x) => x.id === id);
    if (!f) return;
    try {
      await facturasService.eliminarFactura(f.trabajadorId, f.mes);
      toast.success("Factura eliminada");
      await cargar();
    } catch (error) {
      console.error("Error al eliminar factura:", error);
      toast.error("No se pudo eliminar la factura");
    }
  };

  const downloadAllUploaded = () => {
    const uploaded = facturas.filter((factura) => factura.fileUrl);
    uploaded.forEach((factura, index) => {
      window.setTimeout(() => {
        const link = document.createElement("a");
        link.href = urlFactura(factura.fileUrl) ?? "#";
        link.download = factura.fileName || `Factura_${factura.empleado}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }, index * 120);
    });
  };

  return {
    facturas: facturasFiltradas,
    kpis,
    listaMeses,
    listaRoles,
    listaEstados,
    searchTerm,
    setSearchTerm,
    filtroMes,
    setFiltroMes,
    filtroRol,
    setFiltroRol,
    filtroEstado,
    setFiltroEstado,
    isLoading,
    updateFacturaFile,
    removeFactura,
    downloadAllUploaded,
  };
}