import { useState, useMemo } from "react";
import { buildFacturaFileName, facturasService } from "../services/facturasService";
import type { Factura } from "@/types/factura.types";

export function useFacturas() {
  const [facturas, setFacturas] = useState<Factura[]>(() => facturasService.getFacturas());
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroMes, setFiltroMes] = useState("todos");
  const [filtroRol, setFiltroRol] = useState("todos");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const isLoading = false;

  const listaMeses = useMemo(() => ["todos", ...Array.from(new Set(facturas.map((f) => f.mes)))], [facturas]);
  const listaRoles = useMemo(() => ["todos", ...Array.from(new Set(facturas.map((f) => f.rol)))], [facturas]);
  const listaEstados = useMemo(() => ["todos", ...Array.from(new Set(facturas.map((f) => f.estado)))], [facturas]);

  const facturasFiltradas = useMemo(() => {
    return facturas.filter(f => {
      const query = searchTerm.trim().toLowerCase();
      const matchesSearch = !query || [
        f.empleado,
        f.trabajadorId,
        f.ruc,
        f.rol,
        f.area,
        f.periodo,
        f.fileName ?? "",
      ].join(" ").toLowerCase().includes(query);
      const matchesMes = filtroMes === "todos" || f.mes === filtroMes;
      const matchesRol = filtroRol === "todos" || f.rol === filtroRol;
      const matchesEstado = filtroEstado === "todos" || f.estado === filtroEstado;
      return matchesSearch && matchesMes && matchesRol && matchesEstado;
    });
  }, [facturas, searchTerm, filtroMes, filtroRol, filtroEstado]);

  const kpis = useMemo(() => {
    const subidas = facturas.filter((f) => f.estado === "Subida" || f.estado === "Reemplazada").length;
    const pendientes = facturas.filter((f) => f.estado === "Pendiente").length;
    const reemplazadas = facturas.filter((f) => f.estado === "Reemplazada").length;
    const montoTotal = facturas.reduce((acc, f) => acc + f.monto, 0);
    return {
      total: facturas.length,
      subidas,
      pendientes,
      reemplazadas,
      montoTotal,
    };
  }, [facturas]);

  const updateFacturaFile = async (id: number, file: File) => {
    try {
      const updates = await facturasService.updateFactura(id, file);
      setFacturas(prev => prev.map(f => {
        if (f.id !== id) return f;
        return {
          ...f,
          ...updates,
          estado: f.fileUrl ? "Reemplazada" : updates.estado ?? "Subida",
          fileName: buildFacturaFileName(f),
        };
      }));
    } catch (error) {
      console.error("Error al actualizar factura:", error);
    }
  };

  const removeFactura = (id: number) => {
    setFacturas(prev => prev.filter(f => f.id !== id));
    facturasService.deleteFactura(id);
  };

  const downloadAllUploaded = () => {
    const uploaded = facturas.filter((factura) => factura.fileUrl);
    uploaded.forEach((factura, index) => {
      window.setTimeout(() => {
        const link = document.createElement("a");
        link.href = factura.fileUrl ?? "#";
        link.download = factura.fileName || buildFacturaFileName(factura);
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
