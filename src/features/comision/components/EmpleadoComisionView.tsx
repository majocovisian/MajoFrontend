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
  const { ventas, metrics, loading, refresh } = useComisiones("empleado");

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
  } = useFormComision("empleado", refresh);

  const kpis = [
    {
      title: "Ventas Realizadas",
      value: `${metrics.total}`,
      icon: <ShoppingCart size={16} />,
      tone: "blue" as const,
    },
    {
      title: "Firmado",
      value: `${metrics.firmadas}`,
      icon: <FileSignature size={16} />,
      tone: "amber" as const,
    },
    {
      title: "Cierre Completo",
      value: `${metrics.cierres}`,
      icon: <CheckCircle size={16} />,
      tone: "emerald" as const,
    },
    {
      title: "Cancelada",
      value: `${metrics.canceladas}`,
      icon: <XCircle size={16} />,
      tone: "rose" as const,
    },
  ];

  return (
    <div className="px-6 pb-6 animate-in fade-in duration-300">
      <div className="grid gap-4 md:grid-cols-4 mt-4 mb-6">
        <ComisionKpis data={kpis} />
      </div>

      <Card className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5 dark:border-slate-800">
          <h3 className="text-xl font-black uppercase text-slate-900 dark:text-white text-left">
            Mis Ventas Recientes
          </h3>
          <Button
            onClick={() => openNew()}
            className="rounded-full bg-[#004a99] hover:bg-[#0061bd] text-white font-black text-[10px] uppercase h-10 px-5 shadow-sm flex items-center gap-2"
          >
            <span>+</span> Nueva Venta
          </Button>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-400 dark:text-slate-500 font-medium">
            Cargando ventas...
          </div>
        ) : (
          <ComisionTable
            ventas={ventas}
            onEdit={openEdit}
            puedeEditar={(venta) => venta.estado === "firmado"}
          />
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
        soloDatosCliente={Boolean(editingSaleId)}
      />
    </div>
  );
}
