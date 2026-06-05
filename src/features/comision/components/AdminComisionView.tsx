import * as React from "react";
import { Card } from "@/components/ui/card";
import { FileSignature, CheckCircle, Percent } from "lucide-react";
import { ComisionKpis } from "./ComisionKpis";
import { ComisionTable } from "./ComisionTable";
import { useComisiones } from "../hooks/useComisiones";

export function AdminComisionView() {
  const { ventas, metrics, conversionRate } = useComisiones();

  const kpis = [
    { 
      title: "Ventas Firmadas (Global)", 
      value: `${metrics.ventasFirmadas}`, 
      icon: <FileSignature size={24} />, 
      bg: "bg-white", 
      textColor: "text-[#003d7a]", 
      iconBg: "bg-[#0061bd]" 
    },
    { 
      title: "Cierres Completos (Global)", 
      value: `${metrics.cierresCompletos}`, 
      icon: <CheckCircle size={24} />, 
      bg: "bg-white", 
      textColor: "text-emerald-800", 
      iconBg: "bg-[#22c55e]" 
    },
    { 
      title: "Tasa de Conversión (Global)", 
      value: `${conversionRate}%`, 
      icon: <Percent size={24} />, 
      bg: "bg-white", 
      textColor: "text-slate-800", 
      iconBg: "bg-slate-800" 
    },
  ];

  return (
    <div className="px-6 pb-6 animate-in fade-in duration-300">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4 mb-6">
         <ComisionKpis data={kpis.slice(0, 3)} />
      </div>
      
      <Card className="bg-white/95 backdrop-blur-sm border-none shadow-xl rounded-2xl overflow-hidden">
        <div className="p-6 flex justify-between items-center border-b border-gray-100">
          <h3 className="font-bold text-gray-900 text-lg">Todas las Comisiones (Global)</h3>
        </div>
        <ComisionTable ventas={ventas} showAsesor={true} />
      </Card>
    </div>
  );
}