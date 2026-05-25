import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import { EstadoVenta } from "@/types/comision.types";

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  formData: any;
  setField: (field: string, value: string) => void;
  editingSaleId: number | null;
  onSave: () => void;
}

export function FormComisionModal({ isOpen, onOpenChange, formData, setField, editingSaleId, onSave }: Props) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden bg-white rounded-2xl border-none shadow-2xl">
        <DialogHeader className="p-6 pb-4 border-b border-gray-100">
          <div className="flex items-start gap-4">
            <div className="bg-blue-50 p-3 rounded-xl text-[#0061bd]">
              <ShoppingCart size={24} />
            </div>
            <div className="text-left">
              <DialogTitle className="text-xl font-bold text-gray-900">
                {editingSaleId ? "Editar Venta" : "Registro de Venta (RFN006)"}
              </DialogTitle>
              <DialogDescription className="text-sm text-gray-500 mt-1">
                {editingSaleId ? "Actualice los datos o el estado de esta venta" : "Ingrese los datos de la nueva contratación para procesarla"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-6 text-left">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="dni" className="text-xs font-bold text-gray-700 uppercase">DNI CLIENTE</Label>
              <Input
                id="dni"
                placeholder="12345678Z"
                value={formData.dni}
                onChange={(e) => setField("dni", e.target.value)}
                className="bg-gray-50 border-gray-200 focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="campana" className="text-xs font-bold text-gray-700 uppercase">CAMPAÑA</Label>
              <Select value={formData.campana} onValueChange={(v) => setField("campana", v)}>
                <SelectTrigger className="bg-gray-50 border-gray-200 focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl">
                  <SelectValue placeholder="Seleccionar" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Salmming">Salmming</SelectItem>
                  <SelectItem value="Subida">Subida</SelectItem>
                  <SelectItem value="Vodafone">Vodafone</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="nombre" className="text-xs font-bold text-gray-700 uppercase">NOMBRE CLIENTE</Label>
            <Input
              id="nombre"
              placeholder="Marcos Paz"
              value={formData.nombre}
              onChange={(e) => setField("nombre", e.target.value)}
              className="bg-gray-50 border-gray-200 focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="donante" className="text-xs font-bold text-gray-700 uppercase">OPERADOR DONANTE</Label>
              <Input
                id="donante"
                placeholder="Operador actual"
                value={formData.operadorDonante}
                onChange={(e) => setField("operadorDonante", e.target.value)}
                className="bg-gray-50 border-gray-200 focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contrata" className="text-xs font-bold text-gray-700 uppercase">OPERADOR CONTRATA</Label>
              <Input
                id="contrata"
                placeholder="Nuevo operador"
                value={formData.operadorContrata}
                onChange={(e) => setField("operadorContrata", e.target.value)}
                className="bg-gray-50 border-gray-200 focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl"
              />
            </div>
          </div>

          {editingSaleId && (
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <Label htmlFor="estado" className="text-xs font-bold text-gray-700 uppercase">ESTADO DE LA VENTA</Label>
              <Select value={formData.estado} onValueChange={(v) => setField("estado", v)}>
                <SelectTrigger className="bg-gray-50 border-gray-200 focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl font-bold">
                  <SelectValue placeholder="Seleccionar Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FIRMADO" className="text-amber-600 font-bold">FIRMADO</SelectItem>
                  <SelectItem value="CIERRE COMPLETO" className="text-emerald-600 font-bold">CIERRE COMPLETO</SelectItem>
                  <SelectItem value="Cancelada" className="text-red-600 font-bold">CANCELADA</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <DialogFooter className="p-6 pt-2 bg-gray-50 flex sm:justify-start gap-3">
          <Button
            className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-xl px-8 shadow-md"
            onClick={onSave}
          >
            Guardar venta
          </Button>
          <Button
            variant="outline"
            className="rounded-xl font-semibold text-gray-600 bg-white border-gray-200 hover:bg-gray-100"
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
