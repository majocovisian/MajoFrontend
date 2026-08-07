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

// Estructura tipada del formulario de venta.
interface SaleFormData {
  dni_cliente: string;
  nombre_cliente: string;
  id_campana: number | null;
  estado: EstadoVentaBackend;
}

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  formData: SaleFormData;
  setField: (field: keyof SaleFormData, value: string | number | null) => void;
  editingSaleId: string | null;
  saving: boolean;
  campanas: Campana[];
  onSave: () => void;
}

// Modal de formulario para crear o editar una venta.
// Las campañas vienen desde la API, no están hardcodeadas.
// El select de estado siempre está visible, tanto al crear como al editar.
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
      <DialogContent className="sm:max-w-150 p-0 overflow-hidden bg-white rounded-2xl border-none shadow-2xl">
        {/* Encabezado del modal con ícono y título dinámico */}
        <DialogHeader className="p-6 pb-4 border-b border-gray-100">
          <div className="flex items-start gap-4">
            <div className="bg-blue-50 p-3 rounded-xl text-[#0061bd]">
              <ShoppingCart size={24} />
            </div>
            <div className="text-left">
              <DialogTitle className="text-xl font-bold text-gray-900">
                {editingSaleId ? "Editar Venta" : "Registro de Venta"}
              </DialogTitle>
              <DialogDescription className="text-sm text-gray-500 mt-1">
                {editingSaleId
                  ? "Actualice los datos o el estado de esta venta"
                  : "Ingrese los datos de la nueva contratación para procesarla"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-6 text-left">
          {/* Fila superior: DNI y Campaña en dos columnas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Campo DNI del cliente sin maxLength fijo por ahora */}
            <div className="space-y-2">
              <Label
                htmlFor="dni"
                className="text-xs font-bold text-gray-700 uppercase"
              >
                DNI Cliente
              </Label>
              <Input
                id="dni"
                placeholder="12345678"
                value={formData.dni_cliente}
                onChange={(e) => setField("dni_cliente", e.target.value)}
                className="bg-gray-50 border-gray-200 focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl"
              />
            </div>

            {/* Select de campaña poblado desde la API */}
            <div className="space-y-2">
              <Label
                htmlFor="campana"
                className="text-xs font-bold text-gray-700 uppercase"
              >
                Campaña
              </Label>
              <Select
                value={formData.id_campana?.toString() || ""}
                onValueChange={(v) =>
                  setField("id_campana", v ? parseInt(v) : null)
                }
              >
                <SelectTrigger className="bg-gray-50 border-gray-200 focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl">
                  <SelectValue placeholder="Seleccionar campaña" />
                </SelectTrigger>
                <SelectContent>
                  {campanas.length === 0 ? (
                    <SelectItem value="" disabled>
                      Cargando campañas...
                    </SelectItem>
                  ) : (
                    campanas.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nombre}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Campo nombre del cliente, ocupa todo el ancho */}
          <div className="space-y-2">
            <Label
              htmlFor="nombre"
              className="text-xs font-bold text-gray-700 uppercase"
            >
              Nombre Cliente
            </Label>
            <Input
              id="nombre"
              placeholder="Marcos Paz"
              value={formData.nombre_cliente}
              onChange={(e) => setField("nombre_cliente", e.target.value)}
              className="bg-gray-50 border-gray-200 focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl"
            />
          </div>

          {/* Select de estado, siempre visible tanto al crear como al editar */}
          <div className="space-y-2 pt-2 border-t border-gray-100">
            <Label
              htmlFor="estado"
              className="text-xs font-bold text-gray-700 uppercase"
            >
              Estado de la Venta
            </Label>
            <Select
              value={formData.estado}
              onValueChange={(v) => setField("estado", v as EstadoVentaBackend)}
            >
              <SelectTrigger className="bg-gray-50 border-gray-200 focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl font-bold">
                <SelectValue placeholder="Seleccionar Estado" />
              </SelectTrigger>
              <SelectContent>
                {/* Opciones de estado con colores para identificar rápido */}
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

        {/* Footer con botones de guardar y cancelar */}
        <DialogFooter className="p-6 pt-2 bg-gray-50 flex sm:justify-start gap-3">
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
            className="rounded-xl font-semibold text-gray-600 bg-white border-gray-200 hover:bg-gray-100"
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
