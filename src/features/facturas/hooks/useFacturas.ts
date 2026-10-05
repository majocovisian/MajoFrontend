import { useState, useMemo, useEffect, useCallback } from "react";
import { getSocketFacturas, offReconnect } from "@/lib/socket";
import { toast } from "sonner";
import { facturasService, descargarFactura } from "../services/facturasService";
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
    // ✅ Usa el pool central (src/lib/socket.ts): reconexión infinita y sin
    // abrir una conexión io() suelta por fuera del cache.
    const onReconnect = () => cargar();
    const socket = getSocketFacturas(onReconnect);
    if (!socket) return;
    const onFacturaActualizada = (payload: any) => {
      const mensaje = payload?.message || "Actualización de factura";
      toast.info(mensaje);
      cargar();
    };
    socket.on("factura_actualizada", onFacturaActualizada);
    return () => {
      socket.off("factura_actualizada", onFacturaActualizada);
      offReconnect("facturas", onReconnect);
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

  const updateFacturaFile = async (clave: string, file: File) => {
    const f = facturas.find((x) => x.clave === clave);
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

  const removeFactura = async (clave: string) => {
    const f = facturas.find((x) => x.clave === clave);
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

<<<<<<< HEAD
  const downloadAllUploaded = useCallback(async () => {
    const uploaded = facturas.filter((factura) => factura.fileUrl);
    if (uploaded.length === 0) {
      toast.error("No hay facturas subidas para descargar.");
      return;
    }
    try {
      await facturasService.descargarZip([], filtroMes === "todos" ? "" : filtroMes);
    } catch (error) {
      console.error("Error descargando ZIP:", error);
      toast.error("Error al descargar el archivo ZIP");
    }
  }, [facturas, filtroMes]);

  const downloadSelected = useCallback(
    async (ids: number[]) => {
      if (ids.length === 0) {
        toast.error("Selecciona al menos un trabajador.");
        return;
      }
      try {
        await facturasService.descargarZip(ids, filtroMes === "todos" ? "" : filtroMes);
      } catch (error) {
        console.error("Error descargando ZIP:", error);
        toast.error("Error al descargar el archivo ZIP");
      }
    },
    [filtroMes],
  );
=======
  const downloadAllUploaded = async () => {
    const uploaded = facturas.filter((factura) => factura.fileUrl);
    for (const factura of uploaded) {
      await descargarFactura(factura);
    }
  };
>>>>>>> f46f4f99acf7c0a8aad44fddb46f1f884e8a6088

  return {
    facturas: facturasFiltradas,
    allFacturas: facturas,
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
    downloadSelected,
  };
}