"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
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

export function EmpleadoComisionView() {
  const socket = useSocket();
  const { ventas, metrics, loading, refresh } = useComisiones(
    "empleado",
    undefined,
    socket,
  );

  const {
    isModalOpen,
    setIsModalOpen,
    formData,
    setField,
    editingSaleId,
    saving,
    campanas,
    openNew,
    handleSave,
  } = useFormComision("empleado", refresh);

  const kpis = [
    {
      title: "Ventas Realizadas",
      value: `${metrics.total}`,
      icon: <ShoppingCart size={24} />,
      iconBg: "bg-[#0061bd]",
    },
    {
      title: "Firmado",
      value: `${metrics.firmadas}`,
      icon: <FileSignature size={24} />,
      iconBg: "bg-amber-500",
    },
    {
      title: "Cierre Completo",
      value: `${metrics.cierres}`,
      icon: <CheckCircle size={24} />,
      iconBg: "bg-[#22c55e]",
    },
    {
      title: "Cancelada",
      value: `${metrics.canceladas}`,
      icon: <XCircle size={24} />,
      iconBg: "bg-red-500",
    },
  ];

  return (
    <div className="px-6 pb-6 animate-in fade-in duration-300">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 mb-6">
        <ComisionKpis data={kpis} />
      </div>

      <Card className="bg-white dark:bg-slate-800 border-none shadow-xl rounded-2xl overflow-hidden">
        <div className="p-6 flex justify-between items-center border-b border-gray-100 dark:border-slate-700">
          <h3 className="font-bold text-gray-900 dark:text-white text-lg text-left">
            Mis Ventas Recientes
          </h3>
          <Button
            onClick={() => openNew()}
            className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-lg shadow-md flex items-center gap-2"
          >
            <span>+</span> Nueva Venta
          </Button>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-16 text-gray-400 dark:text-slate-500 font-medium">
            Cargando ventas...
          </div>
        ) : (
          <ComisionTable ventas={ventas} />
        )}
      </Card>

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
