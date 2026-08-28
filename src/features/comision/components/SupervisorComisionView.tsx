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
import { comisionService } from "../services/comisionService";
import type { UserRole } from "@/types/auth.types";
import type { Venta } from "@/types/comision.types";

interface Props {
  role: UserRole;
  userId?: number;
}

export function SupervisorComisionView({ role, userId }: Props) {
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
  } = useComisiones(role, userId);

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

  const isAdmin = role === "admin";

  const handleDelete = async (venta: Venta) => {
    try {
      await comisionService.eliminarVenta(venta.id);
      refresh();
    } catch (error) {
      console.error("Error eliminando venta:", error);
      alert("Error al eliminar la venta.");
    }
  };

  const kpisGlobales = [
    {
      title: "Ventas Realizadas",
      value: `${metrics.total}`,
      icon: <ShoppingCart size={24} />,
      iconBg: "bg-blue-600",
    },
    {
      title: "Ventas Firmadas",
      value: `${metrics.firmadas}`,
      icon: <FileSignature size={24} />,
      iconBg: "bg-amber-500",
    },
    {
      title: "Cierres Completos",
      value: `${metrics.cierres}`,
      icon: <CheckCircle size={24} />,
      iconBg: "bg-emerald-500",
    },
    {
      title: "Canceladas",
      value: `${metrics.canceladas}`,
      icon: <XCircle size={24} />,
      iconBg: "bg-red-500",
    },
  ];

  const kpisAsesor = [
    {
      title: "Ventas Firmadas",
      value: `${metrics.firmadas}`,
      icon: <FileSignature size={24} />,
      iconBg: "bg-[#0061bd]",
    },
    {
      title: "Cierres Completos",
      value: `${metrics.cierres}`,
      icon: <CheckCircle size={24} />,
      iconBg: "bg-[#22c55e]",
    },
    {
      title: "Canceladas",
      value: `${metrics.canceladas}`,
      icon: <XCircle size={24} />,
      iconBg: "bg-red-500",
    },
  ];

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
    <div className="flex flex-col gap-6 w-full pb-10">
      {!selectedAsesor && !isAdmin && nombreEquipo && (
        <div className="px-6">
          <p className="text-sm font-bold text-[#0061bd] uppercase tracking-wider">
            Equipo: {nombreEquipo}
          </p>
        </div>
      )}

      {!selectedAsesor && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-6">
          <ComisionKpis data={kpisGlobales} />
        </div>
      )}

      {!selectedAsesor ? (
        <div className="px-6 pb-6 animate-in fade-in duration-300">
          <Card className="bg-white dark:bg-slate-800 border-none shadow-xl rounded-2xl overflow-hidden">
            <div className="p-6 flex justify-between items-center border-b border-gray-100 dark:border-slate-700">
              <h3 className="font-bold text-gray-900 dark:text-white text-lg text-left">
                Listado de Asesores
              </h3>
            </div>
            <div className="overflow-x-auto">
              <Table className="min-w-[900px]">
                <TableHeader className="bg-[#0061bd]">
                  <TableRow className="border-none text-left hover:bg-transparent">
                    <TableHead className="text-xs font-bold text-white uppercase tracking-wider pl-8 py-4">
                      Asesor
                    </TableHead>
                    <TableHead className="text-xs font-bold text-white uppercase tracking-wider py-4">
                      Equipo
                    </TableHead>
                    <TableHead className="text-xs font-bold text-white uppercase tracking-wider py-4">
                      Campaña
                    </TableHead>
                    <TableHead className="text-xs font-bold text-white uppercase tracking-wider py-4">
                      Ventas
                    </TableHead>
                    <TableHead className="text-xs font-bold text-white uppercase tracking-wider py-4">
                      Última Fecha
                    </TableHead>
                    <TableHead className="text-xs font-bold text-white uppercase tracking-wider py-4 text-center">
                      Acciones
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center py-10 text-gray-400 dark:text-slate-500 font-medium"
                      >
                        Cargando asesores...
                      </TableCell>
                    </TableRow>
                  ) : asesores.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center py-10 text-gray-400 dark:text-slate-500 font-medium"
                      >
                        No hay asesores registrados
                      </TableCell>
                    </TableRow>
                  ) : (
                    asesores.map((asesor) => (
                      <TableRow
                        key={asesor.id_empleado}
                        className="border-b border-gray-50 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors text-left"
                      >
                        <TableCell className="pl-8 py-4 font-semibold text-gray-900 dark:text-white text-sm">
                          {asesor.nombre}
                        </TableCell>
                        <TableCell className="py-4 text-gray-600 dark:text-slate-300 font-medium text-sm">
                          {asesor.equipo || "Sin equipo"}
                        </TableCell>
                        <TableCell className="py-4 text-gray-600 dark:text-slate-300 font-medium text-sm">
                          {asesor.campana || "Sin campaña"}
                        </TableCell>
                        <TableCell className="py-4 text-gray-900 dark:text-white font-bold text-sm">
                          {asesor.ventas_count}
                        </TableCell>
                        <TableCell className="py-4 text-gray-500 dark:text-slate-400 text-sm font-medium">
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
        <div className="px-6 pb-6 animate-in slide-in-from-right-4 duration-300">
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="outline"
              size="icon"
              onClick={handleClearSelection}
              className="bg-white dark:bg-slate-800 rounded-full shadow-sm border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700"
            >
              <ArrowLeft size={18} className="text-[#0061bd]" />
            </Button>
            <div className="text-left">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                Vista de conversión
              </h2>
              <p className="text-gray-500 dark:text-slate-400 font-semibold text-sm">
                Asesor: {selectedAsesor.nombre}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <ComisionKpis data={kpisAsesor} />
          </div>

          <Card className="bg-white dark:bg-slate-800 border-none shadow-xl rounded-2xl overflow-hidden">
            <div className="p-6 flex justify-between items-center border-b border-gray-100 dark:border-slate-700">
              <h3 className="font-bold text-gray-900 dark:text-white text-lg text-left">
                Ventas del Asesor
              </h3>
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => openNew(selectedAsesor.id_empleado)}
                  className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-lg shadow-md flex items-center gap-2"
                >
                  <span>+</span> Nueva Venta
                </Button>
              </div>
            </div>
            {loading ? (
              <div className="flex items-center justify-center py-16 text-gray-400 dark:text-slate-500 font-medium">
                Cargando ventas...
              </div>
            ) : (
              <ComisionTable
                ventas={ventas}
                onEdit={openEdit}
                onDelete={isAdmin ? handleDelete : undefined}
              />
            )}
          </Card>
        </div>
      )}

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
