import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileSignature, CheckCircle, Percent } from "lucide-react";
import { ComisionKpis } from "./ComisionKpis";
import { ComisionTable } from "./ComisionTable";
import { ComisionDetalleModal } from "./ComisionDetalleModal";
import { FormComisionModal } from "./FormComisionModal";
import { useComisiones } from "../hooks/useComisiones";
import { useFormComision } from "../hooks/useFormComision";
import { Venta } from "@/types/comision.types";

export function EmpleadoComisionView() {
  const { ventas, conversionRate } = useComisiones();
  const {
    isModalOpen,
    setIsModalOpen,
    formData,
    setField,
    editingSaleId,
    openNew,
    handleSave
  } = useFormComision();

  const [isViewModalOpen, setIsViewModalOpen] = React.useState(false);
  const [saleToView, setSaleToView] = React.useState<Venta | null>(null);

  const handleView = (venta: Venta) => {
    setSaleToView(venta);
    setIsViewModalOpen(true);
  };

  const kpis = [
    { title: "Ventas Firmadas", value: "85", icon: <FileSignature size={24} />, bg: "#8ec3f8", textColor: "text-[#003d7a]", iconBg: "bg-[#0061bd]" },
    { title: "Cierres Completos", value: "60", icon: <CheckCircle size={24} />, bg: "#dcfce7", textColor: "text-emerald-800", iconBg: "bg-[#22c55e]" },
    { title: "Tasa de Conversión", value: `${conversionRate}%`, icon: <Percent size={24} />, bg: "white", textColor: "text-slate-800", iconBg: "bg-slate-800" },
  ];

  // Fix bg format for consistency with component implementation (which expects class names or handled in style)
  // Let's use classes as in ComisionKpis.tsx update
  const kpisFixed = [
    { title: "Ventas Firmadas", value: "85", icon: <FileSignature size={24} />, bg: "bg-[#8ec3f8]", textColor: "text-[#003d7a]", iconBg: "bg-[#0061bd]" },
    { title: "Cierres Completos", value: "60", icon: <CheckCircle size={24} />, bg: "bg-[#dcfce7]", textColor: "text-emerald-800", iconBg: "bg-[#22c55e]" },
    { title: "Tasa de Conversión", value: `${conversionRate}%`, icon: <Percent size={24} />, bg: "bg-white", textColor: "text-slate-800", iconBg: "bg-slate-800" },
  ];

  return (
    <div className="px-6 pb-6 animate-in fade-in duration-300">
      <div className="mt-4 mb-6">
        <ComisionKpis data={kpisFixed} />
      </div>

      <Card className="bg-white/95 backdrop-blur-sm border-none shadow-xl rounded-2xl overflow-hidden">
        <div className="p-6 flex justify-between items-center border-b border-gray-100">
          <h3 className="font-bold text-gray-900 text-lg text-left">Mis Ventas Recientes</h3>
          <Button
            onClick={openNew}
            className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-lg shadow-md flex items-center gap-2"
          >
            <span>+</span> Nueva Venta
          </Button>
        </div>
        <ComisionTable ventas={ventas.slice(0, 5)} onView={handleView} />
      </Card>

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
