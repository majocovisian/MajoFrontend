import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { Venta } from "@/types/comision.types";

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  sale: Venta | null;
}

export function ComisionDetalleModal({ isOpen, onOpenChange, sale }: Props) {
  if (!sale) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden bg-white rounded-2xl border-none shadow-2xl">
        <DialogHeader className="p-6 pb-4 border-b border-gray-100 bg-gray-50/50">
          <div className="flex items-center gap-4">
            <div className="bg-blue-100 p-3 rounded-xl text-[#0061bd]">
              <Eye size={24} />
            </div>
            <div className="text-left">
              <DialogTitle className="text-xl font-bold text-gray-900">
                Resumen de la Venta
              </DialogTitle>
              <DialogDescription className="text-sm text-gray-500 mt-1">
                Detalles de la comisión registrada
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-4 text-left">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-xs font-bold text-gray-500 uppercase">DNI CLIENTE</p>
              <p className="font-semibold text-gray-900">{sale.dniCliente}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-gray-500 uppercase">NOMBRE CLIENTE</p>
              <p className="font-semibold text-gray-900">{sale.nombreCliente}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-gray-500 uppercase">CAMPAÑA</p>
              <p className="font-semibold text-gray-900">{sale.campana}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-gray-500 uppercase">FECHA</p>
              <p className="font-semibold text-gray-900">{sale.fechaVenta}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-gray-500 uppercase">OPERADOR DONANTE</p>
              <p className="font-semibold text-gray-900">{sale.operadorDonante || "N/A"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-gray-500 uppercase">OPERADOR CONTRATA</p>
              <p className="font-semibold text-gray-900">{sale.operadorContrata || "N/A"}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100">
            <p className="text-xs font-bold text-gray-500 uppercase mb-2">ESTADO ACTUAL</p>
            {/* CORREGIDO: sale.estado === 'CANCELADA' */}
            <Badge className={`font-bold border-none shadow-none text-xs px-3 py-1 tracking-wider
              ${sale.estado === 'CIERRE COMPLETO' ? 'bg-emerald-100 text-emerald-600' : sale.estado === 'CANCELADA' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}
            `}>
              {sale.estado}
            </Badge>
          </div>
        </div>

        <DialogFooter className="p-6 pt-0 sm:justify-end">
          <Button
            className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-xl px-6 shadow-md"
            onClick={() => onOpenChange(false)}
          >
            Cerrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}