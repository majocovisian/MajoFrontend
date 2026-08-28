"use client";
import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import type { EstadoVentaBackend, Campana } from "@/types/comision.types";
import { ESTADO_LABELS } from "@/types/comision.types";

interface SaleFormData {
  dni_cliente: string;
  nombre_cliente: string;
  id_campana: string | null;
  estado: EstadoVentaBackend;
}

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  formData: SaleFormData;
  setField: (field: keyof SaleFormData, value: string | null) => void;
  editingSaleId: string | null;
  saving: boolean;
  campanas: Campana[];
  onSave: () => void;
}

export function FormComisionModal({
  isOpen,
  onOpenChange,
  formData,
  setField,
  editingSaleId,
  saving,
  campanas,
  onSave,
}: Props) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-150 p-0 overflow-hidden bg-white dark:bg-slate-800 rounded-2xl border-none shadow-2xl">
        <DialogHeader className="p-6 pb-4 border-b border-gray-100 dark:border-slate-700">
          <div className="flex items-start gap-4">
            <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-xl text-[#0061bd]">
              <ShoppingCart size={24} />
            </div>
            <div className="text-left">
              <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white">
                {editingSaleId ? "Editar Venta" : "Registro de Venta"}
              </DialogTitle>
              <DialogDescription className="text-sm text-gray-500 dark:text-slate-400 mt-1">
                {editingSaleId
                  ? "Actualice los datos o el estado de esta venta"
                  : "Ingrese los datos de la nueva contratación para procesarla"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <div className="p-6 space-y-6 text-left">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label
                htmlFor="dni"
                className="text-xs font-bold text-gray-700 dark:text-slate-300 uppercase"
              >
                DNI Cliente
              </Label>
              <Input
                id="dni"
                placeholder="12345678"
                value={formData.dni_cliente}
                onChange={(e) => setField("dni_cliente", e.target.value)}
                className="bg-gray-50 dark:bg-slate-900 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="campana"
                className="text-xs font-bold text-gray-700 dark:text-slate-300 uppercase"
              >
                Campaña
              </Label>
              <Select
                value={formData.id_campana ?? ""}
                onValueChange={(v) => setField("id_campana", v || null)}
              >
                <SelectTrigger className="bg-gray-50 dark:bg-slate-900 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl">
                  <SelectValue placeholder="Seleccionar campaña" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-slate-800">
                  {campanas.length === 0 ? (
                    <SelectItem value="" disabled>
                      Cargando campañas...
                    </SelectItem>
                  ) : (
                    campanas
                      .filter((c) => c.activo === true)
                      .map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.nombre}
                        </SelectItem>
                      ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label
              htmlFor="nombre"
              className="text-xs font-bold text-gray-700 dark:text-slate-300 uppercase"
            >
              Nombre Cliente
            </Label>
            <Input
              id="nombre"
              placeholder="Marcos Paz"
              value={formData.nombre_cliente}
              onChange={(e) => setField("nombre_cliente", e.target.value)}
              className="bg-gray-50 dark:bg-slate-900 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl"
            />
          </div>
          <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-slate-700">
            <Label
              htmlFor="estado"
              className="text-xs font-bold text-gray-700 dark:text-slate-300 uppercase"
            >
              Estado de la Venta
            </Label>
            <Select
              value={formData.estado}
              onValueChange={(v) => setField("estado", v as EstadoVentaBackend)}
            >
              <SelectTrigger className="bg-gray-50 dark:bg-slate-900 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl font-bold">
                <SelectValue placeholder="Seleccionar Estado" />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-slate-800">
                <SelectItem
                  value="firmado"
                  className="text-amber-600 font-bold"
                >
                  {ESTADO_LABELS.firmado}
                </SelectItem>
                <SelectItem
                  value="cierre_completo"
                  className="text-emerald-600 font-bold"
                >
                  {ESTADO_LABELS.cierre_completo}
                </SelectItem>
                <SelectItem
                  value="cancelada"
                  className="text-red-600 font-bold"
                >
                  {ESTADO_LABELS.cancelada}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter className="p-6 pt-2 bg-gray-50 dark:bg-slate-900/50 flex sm:justify-start gap-3">
          <Button
            className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-xl px-8 shadow-md"
            onClick={onSave}
            disabled={saving}
          >
            {saving
              ? "Guardando..."
              : editingSaleId
                ? "Guardar cambios"
                : "Guardar venta"}
          </Button>
          <Button
            variant="outline"
            className="rounded-xl font-semibold text-gray-600 dark:text-slate-300 bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-700"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancelar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
