import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, FileSignature, CheckCircle, Percent, ShoppingCart } from "lucide-react";
import { ComisionKpis } from "./ComisionKpis";
import { ComisionTable } from "./ComisionTable";
import { ComisionDetalleModal } from "./ComisionDetalleModal";
import { FormComisionModal } from "./FormComisionModal";
import { useComisiones } from "../hooks/useComisiones";
import { useFormComision } from "../hooks/useFormComision";
import { Venta } from "@/types/comision.types";
import type { UserRole } from "@/types/auth.types";

interface Props {
  role: UserRole;
  userId?: number;
}

export function SupervisorComisionView({ role, userId }: Props) {
  const { 
    ventas, 
    asesores, 
    selectedAsesor, 
    handleSelectAsesor, 
    handleClearSelection, 
    conversionRate,
    metrics
  } = useComisiones(role, userId);

  const {
    isModalOpen,
    setIsModalOpen,
    formData,
    setField,
    editingSaleId,
    openNew,
    openEdit,
    handleSave
  } = useFormComision();

  const [isViewModalOpen, setIsViewModalOpen] = React.useState(false);
  const [saleToView, setSaleToView] = React.useState<Venta | null>(null);

  const handleView = (venta: Venta) => {
    setSaleToView(venta);
    setIsViewModalOpen(true);
  };

  const kpisSupervisor = [
    { title: "Ventas Realizadas", value: `${metrics.ventasTotales}`, icon: <ShoppingCart size={24} />, bg: "bg-white", textColor: "text-gray-900", iconBg: "bg-blue-600" },
    { title: "Ventas Firmadas", value: `${metrics.ventasFirmadas}`, icon: <FileSignature size={24} />, bg: "bg-white", textColor: "text-gray-900", iconBg: "bg-amber-500" },
    { title: "Cierres Completos", value: `${metrics.cierresCompletos}`, icon: <CheckCircle size={24} />, bg: "bg-white", textColor: "text-gray-900", iconBg: "bg-emerald-500" },
    { title: "Canceladas", value: `${metrics.canceladas}`, icon: <ArrowLeft size={24} />, bg: "bg-white", textColor: "text-gray-900", iconBg: "bg-red-500" },
  ];

  const kpisConversion = [
    { title: "Ventas Firmadas", value: `${metrics.ventasFirmadas}`, icon: <FileSignature size={24} />, bg: "bg-white", textColor: "text-[#003d7a]", iconBg: "bg-[#0061bd]" },
    { title: "Cierres Completos", value: `${metrics.cierresCompletos}`, icon: <CheckCircle size={24} />, bg: "bg-white", textColor: "text-emerald-800", iconBg: "bg-[#22c55e]" },
    { title: "Tasa de Conversión", value: `${conversionRate}%`, icon: <Percent size={24} />, bg: "bg-white", textColor: "text-slate-800", iconBg: "bg-slate-800" },
  ];

  return (
    <div className="flex flex-col gap-6 w-full">
      {!selectedAsesor && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-6">
          <ComisionKpis data={kpisSupervisor} />
        </div>
      )}

      {!selectedAsesor ? (
        <div className="px-6 pb-6 animate-in fade-in duration-300">
          <Card className="bg-white/95 backdrop-blur-sm border-none shadow-xl rounded-2xl overflow-hidden">
            <div className="p-6 flex justify-between items-center border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-lg">Listado de Asesores</h3>
              <button className="text-sm font-bold text-[#0061bd] hover:underline">Ver Todo</button>
            </div>
            <Table>
              <TableHeader className="bg-gray-50/50">
                <TableRow className="border-none text-left">
                  <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider pl-8 py-4">ASESOR</TableHead>
                  <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">CAMPAÑA</TableHead>
                  <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">ESTADO</TableHead>
                  <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">FECHA</TableHead>
                  <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4 text-center">ACCIONES</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {asesores.map((asesor) => (
                  <TableRow key={asesor.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors text-left">
                    <TableCell className="pl-8 py-4 font-semibold text-gray-900 text-sm">{asesor.nombre}</TableCell>
                    <TableCell className="py-4 text-gray-600 font-medium text-sm">{asesor.campana}</TableCell>
                    <TableCell className="py-4">
                      <Badge className="bg-emerald-100 hover:bg-emerald-100 text-emerald-600 font-bold border-none shadow-none text-[10px] px-2 py-0.5">
                        {asesor.estado}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4 text-gray-500 text-sm font-medium">{asesor.fecha}</TableCell>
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
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      ) : (
        <div className="px-6 pb-6 animate-in slide-in-from-right-4 duration-300">
          <div className="flex items-center gap-4 mb-6">
            <Button variant="outline" size="icon" onClick={handleClearSelection} className="bg-white rounded-full shadow-sm border-gray-200 hover:bg-gray-50">
              <ArrowLeft size={18} className="text-[#0061bd]" />
            </Button>
            <div className="text-left">
              {/* CORREGIDO: Cambiado text-white a clases oscuras para el fondo blanco */}
              <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Vista de conversión</h2>
              <p className="text-gray-500 font-semibold text-sm">Asesor: {selectedAsesor.nombre}</p>
            </div>
          </div>

          {/* CORREGIDO: Añadido Grid responsivo de 3 columnas para alinear los KPIs de conversión */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <ComisionKpis data={kpisConversion} />
          </div>

          <Card className="bg-white/95 backdrop-blur-sm border-none shadow-xl rounded-2xl overflow-hidden">
            <div className="p-6 flex justify-between items-center border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-lg">Ventas del Asesor</h3>
              <div className="flex items-center gap-3">
                <Button
                  onClick={openNew}
                  className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-lg shadow-md flex items-center gap-2"
                >
                  <span>+</span> Nueva Venta
                </Button>
                <button className="text-sm font-bold text-[#0061bd] hover:underline">Ver Todo</button>
              </div>
            </div>
            <ComisionTable ventas={ventas} onView={handleView} onEdit={openEdit} />
          </Card>
        </div>
      )}

      <ComisionDetalleModal isOpen={isViewModalOpen} onOpenChange={setIsViewModalOpen} sale={saleToView} />
      <FormComisionModal 
        isOpen={isModalOpen} 
        onOpenChange={setIsModalOpen} 
        formData={formData} 
        setField={setField} 
        editingSaleId={editingSaleId} 
        onSave={handleSave} 
      />
    </div>
  );
}