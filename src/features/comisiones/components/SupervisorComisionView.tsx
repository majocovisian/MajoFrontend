"use client";
import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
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
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { getAvatarUrl, getInitials } from "@/lib/media";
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
      icon: ShoppingCart,
      color: "text-blue-600 dark:text-blue-300",
      bg: "bg-blue-50 dark:bg-blue-500/15",
    },
    {
      title: "Ventas Firmadas",
      value: `${metrics.firmadas}`,
      icon: FileSignature,
      color: "text-amber-600 dark:text-amber-300",
      bg: "bg-amber-50 dark:bg-amber-500/15",
    },
    {
      title: "Cierres Completos",
      value: `${metrics.cierres}`,
      icon: CheckCircle,
      color: "text-emerald-600 dark:text-emerald-300",
      bg: "bg-emerald-50 dark:bg-emerald-500/15",
    },
    {
      title: "Canceladas",
      value: `${metrics.canceladas}`,
      icon: XCircle,
      color: "text-rose-600 dark:text-rose-300",
      bg: "bg-rose-50 dark:bg-rose-500/15",
    },
  ];

  const kpisAsesor = [
    {
      title: "Ventas Firmadas",
      value: `${metrics.firmadas}`,
      icon: FileSignature,
      color: "text-amber-600 dark:text-amber-300",
      bg: "bg-amber-50 dark:bg-amber-500/15",
    },
    {
      title: "Cierres Completos",
      value: `${metrics.cierres}`,
      icon: CheckCircle,
      color: "text-emerald-600 dark:text-emerald-300",
      bg: "bg-emerald-50 dark:bg-emerald-500/15",
    },
    {
      title: "Canceladas",
      value: `${metrics.canceladas}`,
      icon: XCircle,
      color: "text-rose-600 dark:text-rose-300",
      bg: "bg-rose-50 dark:bg-rose-500/15",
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
          <p className="text-sm font-bold text-[#0061bd] dark:text-[#5C9DFF] uppercase tracking-wider">
            Equipo: {nombreEquipo}
          </p>
        </div>
      )}

      {!selectedAsesor && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 px-6">
          <ComisionKpis data={kpisGlobales} />
        </div>
      )}

      {!selectedAsesor ? (
        <div className="px-6 pb-6 animate-in fade-in duration-300">
          <Card className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5 dark:border-slate-800">
              <h3 className="text-xl font-black uppercase text-slate-900 dark:text-white text-left">
                Listado de Asesores
              </h3>
            </div>
            <div className="overflow-x-auto">
              <Table className="min-w-[900px]">
                <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
                  <TableRow className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                    <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      Asesor
                    </TableHead>
                    <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      Equipo
                    </TableHead>
                    <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      Campaña
                    </TableHead>
                    <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      Ventas
                    </TableHead>
                    <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      Última Fecha
                    </TableHead>
                    <TableHead className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      Acciones
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center py-10 text-slate-400 dark:text-slate-500 font-medium"
                      >
                        Cargando asesores...
                      </TableCell>
                    </TableRow>
                  ) : asesores.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center py-10 text-slate-400 dark:text-slate-500 font-medium"
                      >
                        No hay asesores registrados
                      </TableCell>
                    </TableRow>
                  ) : (
                    asesores.map((asesor) => (
                      <TableRow
                        key={asesor.id_empleado}
                        className="group border-b border-slate-100 transition-colors hover:bg-[#004a99]/3 dark:border-slate-800 dark:hover:bg-slate-800/50 text-left"
                      >
                        <TableCell className="px-6 py-4 font-semibold text-slate-900 dark:text-white text-sm">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9 border border-slate-100 shadow-sm dark:border-slate-700">
                              {getAvatarUrl(asesor.foto) ? (
                                <AvatarImage
                                  src={getAvatarUrl(asesor.foto) ?? undefined}
                                  alt={asesor.nombre}
                                  className="object-cover"
                                />
                              ) : null}
                              <AvatarFallback className="bg-[#004a99] text-[10px] font-black text-white">
                                {getInitials(asesor.nombre)}
                              </AvatarFallback>
                            </Avatar>
                            <span>{asesor.nombre}</span>
                            <EtiquetaVendedorVodafone id={asesor.id_empleado} />
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4 text-slate-600 dark:text-slate-300 font-medium text-sm">
                          {asesor.equipo || "Sin equipo"}
                        </TableCell>
                        <TableCell className="px-6 py-4 text-slate-600 dark:text-slate-300 font-medium text-sm">
                          {asesor.campana || "Sin campaña"}
                        </TableCell>
                        <TableCell className="px-6 py-4 text-slate-900 dark:text-white font-bold text-sm">
                          {asesor.ventas_count}
                        </TableCell>
                        <TableCell className="px-6 py-4 text-slate-500 dark:text-slate-400 text-sm font-medium">
                          {formatearFecha(asesor.ultima_fecha)}
                        </TableCell>
                        <TableCell className="px-6 py-4 text-center">
                          <Button
                            size="sm"
                            onClick={() => handleSelectAsesor(asesor)}
                            className="bg-[#004a99] hover:bg-[#0061bd] text-white font-bold text-xs h-8 px-4 rounded-lg shadow-sm"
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
              className="bg-white dark:bg-slate-900 rounded-full shadow-sm border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              <ArrowLeft size={18} className="text-[#004a99]" />
            </Button>
            <div className="text-left">
              <h2 className="text-2xl font-black uppercase text-slate-900 dark:text-white tracking-tight">
                Vista de conversión
              </h2>
              <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                Asesor:{" "}
                <span className="text-lg font-black uppercase text-slate-900 dark:text-white">
                  {selectedAsesor.nombre}
                </span>
                <EtiquetaVendedorVodafone id={selectedAsesor.id_empleado} className="ml-2" />
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <ComisionKpis data={kpisAsesor} />
          </div>

          <Card className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5 dark:border-slate-800">
              <h3 className="text-xl font-black uppercase text-slate-900 dark:text-white text-left">
                Ventas del Asesor
              </h3>
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => openNew(selectedAsesor.id_empleado)}
                  className="rounded-full bg-[#004a99] hover:bg-[#0061bd] text-white font-black text-[10px] uppercase h-10 px-5 shadow-sm flex items-center gap-2"
                >
                  <span>+</span> Nueva Venta
                </Button>
              </div>
            </div>
            {loading ? (
              <div className="flex items-center justify-center py-16 text-slate-400 dark:text-slate-500 font-medium">
                Cargando ventas...
              </div>
            ) : (
              <ComisionTable
                ventas={ventas}
                onEdit={openEdit}
                onDelete={handleDelete}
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
