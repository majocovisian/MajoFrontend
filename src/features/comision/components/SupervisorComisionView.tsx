"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  FileSignature,
  CheckCircle,
  XCircle,
  ShoppingCart,
} from "lucide-react";
import { ComisionKpis } from "./ComisionKpis";
import { ComisionTable } from "./ComisionTable";
import { FormComisionModal } from "./FormComisionModal";
import { useComisiones } from "../hooks/useComisiones";
import { useFormComision } from "../hooks/useFormComision";
import { useSocket } from "@/hooks/useSocket";
import { comisionService } from "../services/comisionService";
import type { UserRole } from "@/types/auth.types";
import type { Venta } from "@/types/comision.types";

interface Props {
  role: UserRole;
  userId?: number;
}

// Vista compartida entre supervisor y admin.
// Supervisor ve su equipo, admin ve todos. Ambos pueden crear y editar
// ventas para los asesores. Solo el admin puede eliminar ventas.
export function SupervisorComisionView({ role, userId }: Props) {
  const socket = useSocket();
  const {
    ventas,
    asesores,
    metrics,
    nombreEquipo,
    selectedAsesor,
    loading,
    handleSelectAsesor,
    handleClearSelection,
    refresh,
  } = useComisiones(role, userId, socket);

  // Pasamos el rol para que el hook sepa qué endpoint usar al crear
  const {
    isModalOpen,
    setIsModalOpen,
    formData,
    setField,
    editingSaleId,
    saving,
    campanas,
    openNew,
    openEdit,
    handleSave,
  } = useFormComision(role, refresh);

  // Determina si es admin para mostrar botón de eliminar
  const isAdmin = role === "admin";

  // Elimina una venta permanentemente de la base de datos.
  // Solo el admin puede hacerlo. Muestra confirmación antes de ejecutar.
  const handleDelete = async (venta: Venta) => {
    try {
      await comisionService.eliminarVenta(venta.id);
      refresh();
    } catch (error) {
      console.error("Error eliminando venta:", error);
      alert("Error al eliminar la venta.");
    }
  };

  // 4 cards de estadísticas globales (del equipo o de todos)
  const kpisGlobales = [
    {
      title: "Ventas Realizadas",
      value: `${metrics.total}`,
      icon: <ShoppingCart size={24} />,
      bg: "bg-white",
      textColor: "text-gray-900",
      iconBg: "bg-blue-600",
    },
    {
      title: "Ventas Firmadas",
      value: `${metrics.firmadas}`,
      icon: <FileSignature size={24} />,
      bg: "bg-white",
      textColor: "text-gray-900",
      iconBg: "bg-amber-500",
    },
    {
      title: "Cierres Completos",
      value: `${metrics.cierres}`,
      icon: <CheckCircle size={24} />,
      bg: "bg-white",
      textColor: "text-gray-900",
      iconBg: "bg-emerald-500",
    },
    {
      title: "Canceladas",
      value: `${metrics.canceladas}`,
      icon: <XCircle size={24} />,
      bg: "bg-white",
      textColor: "text-gray-900",
      iconBg: "bg-red-500",
    },
  ];

  // 3 cards del asesor seleccionado (sin tasa de conversión)
  const kpisAsesor = [
    {
      title: "Ventas Firmadas",
      value: `${metrics.firmadas}`,
      icon: <FileSignature size={24} />,
      bg: "bg-white",
      textColor: "text-[#003d7a]",
      iconBg: "bg-[#0061bd]",
    },
    {
      title: "Cierres Completos",
      value: `${metrics.cierres}`,
      icon: <CheckCircle size={24} />,
      bg: "bg-white",
      textColor: "text-emerald-800",
      iconBg: "bg-[#22c55e]",
    },
    {
      title: "Canceladas",
      value: `${metrics.canceladas}`,
      icon: <XCircle size={24} />,
      bg: "bg-white",
      textColor: "text-red-800",
      iconBg: "bg-red-500",
    },
  ];

  // Formatea la fecha a formato peruano DD/MM/YYYY
  const formatearFecha = (fecha: string) => {
    if (!fecha) return "—";
    const d = new Date(fecha);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("es-PE", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Nombre del equipo visible solo para el supervisor */}
      {!selectedAsesor && !isAdmin && nombreEquipo && (
        <div className="px-6">
          <p className="text-sm font-bold text-[#0061bd] uppercase tracking-wider">
            Equipo: {nombreEquipo}
          </p>
        </div>
      )}

      {/* Cards globales solo en el listado de asesores */}
      {!selectedAsesor && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-6">
          <ComisionKpis data={kpisGlobales} />
        </div>
      )}

      {/* ════════════════════════════════════════════
          PANTALLA 1: Listado de Asesores
          ════════════════════════════════════════════ */}
      {!selectedAsesor ? (
        <div className="px-6 pb-6 animate-in fade-in duration-300">
          <Card className="bg-white/95 backdrop-blur-sm border-none shadow-xl rounded-2xl overflow-hidden">
            <div className="p-6 flex justify-between items-center border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-lg text-left">
                Listado de Asesores
              </h3>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50/50">
                  <TableRow className="border-none text-left">
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider pl-8 py-4">
                      Asesor
                    </TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">
                      Equipo
                    </TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">
                      Campaña
                    </TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">
                      Ventas
                    </TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">
                      Última Fecha
                    </TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4 text-center">
                      Acciones
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center py-10 text-gray-400 font-medium"
                      >
                        Cargando asesores...
                      </TableCell>
                    </TableRow>
                  ) : asesores.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center py-10 text-gray-400 font-medium"
                      >
                        No hay asesores registrados
                      </TableCell>
                    </TableRow>
                  ) : (
                    asesores.map((asesor) => (
                      <TableRow
                        key={asesor.id_empleado}
                        className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors text-left"
                      >
                        <TableCell className="pl-8 py-4 font-semibold text-gray-900 text-sm">
                          {asesor.nombre}
                        </TableCell>
                        <TableCell className="py-4 text-gray-600 font-medium text-sm">
                          {asesor.equipo || "Sin equipo"}
                        </TableCell>
                        <TableCell className="py-4 text-gray-600 font-medium text-sm">
                          {asesor.campana || "Sin campaña"}
                        </TableCell>
                        <TableCell className="py-4 text-gray-900 font-bold text-sm">
                          {asesor.ventas_count}
                        </TableCell>
                        <TableCell className="py-4 text-gray-500 text-sm font-medium">
                          {formatearFecha(asesor.ultima_fecha)}
                        </TableCell>
                        <TableCell className="py-4 text-center">
                          <Button
                            size="sm"
                            onClick={() => handleSelectAsesor(asesor)}
                            className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold text-xs h-8 px-4 rounded-lg shadow-md shadow-blue-900/20"
                          >
                            Ver Ventas
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      ) : (
        /* ════════════════════════════════════════════
           PANTALLA 2: Vista de Ventas del Asesor
           ════════════════════════════════════════════ */
        <div className="px-6 pb-6 animate-in slide-in-from-right-4 duration-300">
          {/* Botón volver y nombre del asesor seleccionado */}
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="outline"
              size="icon"
              onClick={handleClearSelection}
              className="bg-white rounded-full shadow-sm border-gray-200 hover:bg-gray-50"
            >
              <ArrowLeft size={18} className="text-[#0061bd]" />
            </Button>
            <div className="text-left">
              <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
                Vista de conversión
              </h2>
              <p className="text-gray-500 font-semibold text-sm">
                Asesor: {selectedAsesor.nombre}
              </p>
            </div>
          </div>

          {/* 3 cards del asesor seleccionado */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <ComisionKpis data={kpisAsesor} />
          </div>

          {/* Tabla de ventas del asesor con botones editar y eliminar */}
          <Card className="bg-white/95 backdrop-blur-sm border-none shadow-xl rounded-2xl overflow-hidden">
            <div className="p-6 flex justify-between items-center border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-lg text-left">
                Ventas del Asesor
              </h3>
              <div className="flex items-center gap-3">
                {/* Crea venta PARA el asesor seleccionado, no para el supervisor/admin */}
                <Button
                  onClick={() => openNew(selectedAsesor.id_empleado)}
                  className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-lg shadow-md flex items-center gap-2"
                >
                  <span>+</span> Nueva Venta
                </Button>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-16 text-gray-400 font-medium">
                Cargando ventas...
              </div>
            ) : (
              // onDelete solo se pasa si es admin, el supervisor no ve el botón
              <ComisionTable
                ventas={ventas}
                onEdit={openEdit}
                onDelete={isAdmin ? handleDelete : undefined}
              />
            )}
          </Card>
        </div>
      )}

      {/* Modal de formulario para crear/editar venta */}
      <FormComisionModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        formData={formData}
        setField={setField}
        editingSaleId={editingSaleId}
        saving={saving}
        campanas={campanas}
        onSave={handleSave}
      />
    </div>
  );
}
