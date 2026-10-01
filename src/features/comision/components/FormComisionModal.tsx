"use client";
import * as React from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ShoppingCart, FileSignature, Lock, Info } from "lucide-react";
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
  /** Empleado editando: solo puede cambiar DNI y nombre del cliente. */
  soloDatosCliente?: boolean;
}

export const FormComisionModal = React.memo(function FormComisionModal({
  isOpen, onOpenChange, formData, setField, editingSaleId, saving, campanas, onSave, soloDatosCliente = false,
}: Props) {
  const isEditing = Boolean(editingSaleId);
  const estadoBloqueado = !isEditing || soloDatosCliente; // ✅ al crear, estado fijo en "firmado"

  // ✅✅ DNI: solo números, tope 9 dígitos
  const handleDni = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      // ✅✅ Letras + números, sin espacios/símbolos, mayúsculas, máx 9
      const limpio = e.target.value
        .replace(/[^a-zA-Z0-9]/g, "")
        .toUpperCase()
        .slice(0, 9);
      setField("dni_cliente", limpio);
    },
    [setField],
  );
  const dniValido = /^[A-Z0-9]{8,9}$/.test(formData.dni_cliente);
  const dniError =
    formData.dni_cliente.length > 0 && !dniValido
      ? "El DNI debe tener entre 8 y 9 caracteres (letras o números)"
      : null;

  const handleNombre = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setField("nombre_cliente", e.target.value),
    [setField],
  );
  const handleCampana = React.useCallback(
    (v: string) => setField("id_campana", v || null),
    [setField],
  );
  const handleEstado = React.useCallback(
    (v: string) => setField("estado", v as EstadoVentaBackend),
    [setField],
  );

  // ✅ Al abrir en modo creación: fuerza "firmado"
  React.useEffect(() => {
    if (isOpen && !isEditing && formData.estado !== "firmado") {
      setField("estado", "firmado");
    }
  }, [isOpen, isEditing, formData.estado, setField]);

  // ✅ Bloquea el guardado si el DNI no cumple 8–9 dígitos
  const handleSaveClick = React.useCallback(() => {
    if (!dniValido) return;
    onSave();
  }, [dniValido, onSave]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px] p-0 overflow-hidden bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl">
        {/* HEADER */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-start gap-4">
            <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-xl text-[#004a99] dark:text-[#5C9DFF] shrink-0">
              <ShoppingCart size={24} />
            </div>
            <div className="text-left min-w-0">
              <DialogTitle className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                {isEditing ? "Editar Venta" : "Registro de Venta"}
              </DialogTitle>
              <DialogDescription className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {isEditing
                  ? "Actualice los datos o el estado de esta venta"
                  : "Ingrese los datos de la nueva contratación para procesarla"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* FORMULARIO */}
        <div className="p-6 space-y-5 text-left">
          {/* ✅ DNI + Nombre en una fila (máximo aprovechamiento) */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            <div className="sm:col-span-2 flex flex-col gap-2">
              <Label htmlFor="dni_cliente" className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase tracking-widest">
                DNI Cliente
              </Label>
              <Input
                id="dni_cliente"
                value={formData.dni_cliente}
                onChange={handleDni}
                placeholder="Ej: 12345678 · X12345678"
                maxLength={9}
                className={`h-12 w-full bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl font-mono text-base focus:border-[#0061bd] focus:ring-[#0061bd]/20 ${dniError ? "border-red-400 focus:border-red-400 focus:ring-red-400/20" : ""
                  }`}
              />
              {dniError && (
                <p className="text-[10px] font-bold text-red-500">{dniError}</p>
              )}
            </div>

            <div className="sm:col-span-3 flex flex-col gap-2">
              <Label htmlFor="nombre_cliente" className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase tracking-widest">
                Nombre Cliente
              </Label>
              <Input
                id="nombre_cliente"
                value={formData.nombre_cliente}
                onChange={handleNombre}
                placeholder="Nombre completo del cliente"
                className="h-12 w-full bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl font-bold focus:border-[#0061bd] focus:ring-[#0061bd]/20"
              />
            </div>
          </div>

          {/* ✅ Campaña a todo lo ancho */}
          <div className="flex flex-col gap-2">
            <Label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase tracking-widest">
              Campaña
            </Label>
            <Select value={formData.id_campana ?? ""} onValueChange={handleCampana} disabled={soloDatosCliente}>
              <SelectTrigger className="h-12 w-full bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl font-bold focus:border-[#0061bd] focus:ring-[#0061bd]/20">
                <SelectValue placeholder="Seleccionar campaña..." />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-slate-800">
                {campanas.length === 0 ? (
                  <SelectItem value="__vacio__" disabled>
                    No hay campañas disponibles
                  </SelectItem>
                ) : (
                  campanas
                    .filter((c) => c.activo === true)
                    .map((c) => (
                      <SelectItem key={c.id} value={String(c.id)} className="font-semibold">
                        {c.nombre}
                      </SelectItem>
                    ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* ✅ Estado: bloqueado al crear */}
          <div className="flex flex-col gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
            <Label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase tracking-widest flex items-center gap-2">
              Estado de la Venta
              {estadoBloqueado && !soloDatosCliente && (
                <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded-full">
                  <Lock size={10} /> Fijo al crear
                </span>
              )}
            </Label>
            <Select value={formData.estado} onValueChange={handleEstado} disabled={estadoBloqueado}>
              <SelectTrigger
                className={`h-12 w-full bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 rounded-xl focus:border-[#0061bd] focus:ring-[#0061bd]/20 ${estadoBloqueado ? "opacity-60 cursor-not-allowed" : "text-slate-900 dark:text-white font-bold"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <FileSignature size={14} />
                  <SelectValue placeholder="Seleccionar Estado" />
                </div>
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-slate-800">
                <SelectItem value="firmado" className="text-amber-600 font-bold">
                  {ESTADO_LABELS.firmado}
                </SelectItem>
                <SelectItem value="cierre_completo" className="text-emerald-600 font-bold">
                  {ESTADO_LABELS.cierre_completo}
                </SelectItem>
                <SelectItem value="cancelada" className="text-red-600 font-bold">
                  {ESTADO_LABELS.cancelada}
                </SelectItem>
              </SelectContent>
            </Select>

            {estadoBloqueado && !soloDatosCliente && (
              <div className="flex items-start gap-2 mt-1 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/50">
                <Info size={14} className="text-[#004a99] dark:text-[#5C9DFF] shrink-0 mt-0.5" />
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
                  Toda nueva venta inicia como <b className="text-amber-600">FIRMADO</b>. El
                  supervisor podrá cambiar el estado después (Cierre completo o Cancelada).
                </p>
              </div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <DialogFooter className="p-6 pt-2 bg-slate-50 dark:bg-slate-900/50 flex sm:justify-end gap-3 border-t border-slate-100 dark:border-slate-700">
          <Button
            variant="outline"
            className="rounded-xl font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 h-11 px-5"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancelar
          </Button>
          <Button
            className="bg-[#004a99] hover:bg-[#0061bd] text-white font-black rounded-xl h-11 px-6 shadow-sm"
            onClick={handleSaveClick}
            disabled={saving || !dniValido}
          >
            {saving ? "Guardando..." : isEditing ? "Guardar cambios" : "Guardar venta"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});