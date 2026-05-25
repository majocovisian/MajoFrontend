import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookOpen, Users, UserCheck } from "lucide-react";
import type { Empleado } from "@/types/empleado.types";
import { useEmpleadoForm } from "../hooks/useEmpleadoForm";

interface EmpleadoFormModalProps {
  employee?: Empleado | null;
  isOpen: boolean;
  onClose: (val: boolean) => void;
  isEditing: boolean;
}

export function EmpleadoFormModal({ employee, isOpen, onClose, isEditing }: EmpleadoFormModalProps) {
  const { employeeType, setEmployeeType, isPadreMadre, setIsPadreMadre } = useEmpleadoForm(employee);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto p-0 bg-white border-none shadow-2xl rounded-2xl">
        <DialogTitle className="sr-only">Agregar / Editar Empleado</DialogTitle>
        <div className="p-8 space-y-8">

          {/* Tipo de Empleado */}
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
              <BookOpen className="w-4 h-4 text-slate-400" /> Tipo de Empleado
            </h3>
            <div className="flex gap-4">
              <label className={`flex-1 p-4 rounded-xl border-2 cursor-pointer transition-all ${employeeType === 'normal' ? 'border-[#0061bd] bg-blue-50/50 shadow-sm' : 'border-slate-100 hover:border-slate-200 bg-white'}`}>
                <input type="radio" className="sr-only" checked={employeeType === 'normal'} onChange={() => setEmployeeType('normal')} />
                <div className="flex flex-col gap-1 items-center">
                  <div className="font-bold text-slate-800">Colaborador</div>
                  <div className="text-[10px] text-slate-500 font-semibold text-center">Planilla Completa</div>
                </div>
              </label>

              <label className={`flex-1 p-4 rounded-xl border-2 cursor-pointer transition-all ${employeeType === 'externo' ? 'border-[#0061bd] bg-blue-50/50 shadow-sm' : 'border-slate-100 hover:border-slate-200 bg-white'}`}>
                <input type="radio" className="sr-only" checked={employeeType === 'externo'} onChange={() => setEmployeeType('externo')} />
                <div className="flex flex-col gap-1 items-center">
                  <div className="font-bold text-slate-800">Recibos por Honorarios</div>
                  <div className="text-[10px] text-slate-500 font-semibold text-center">Servicios de terceros</div>
                </div>
              </label>

              <label className={`flex-1 p-4 rounded-xl border-2 cursor-pointer transition-all ${employeeType === 'practicante' ? 'border-[#0061bd] bg-blue-50/50 shadow-sm' : 'border-slate-100 hover:border-slate-200 bg-white'}`}>
                <input type="radio" className="sr-only" checked={employeeType === 'practicante'} onChange={() => setEmployeeType('practicante')} />
                <div className="flex flex-col gap-1 items-center">
                  <div className="font-bold text-slate-800">Practicante</div>
                  <div className="text-[10px] text-slate-500 font-semibold text-center">Convenio formativo</div>
                </div>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">NOMBRE</Label>
              <Input placeholder="Nombre" defaultValue={employee?.name || ""} className="bg-white border-slate-200" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">APELLIDO PATERNO</Label>
              <Input placeholder="Apellido Paterno" defaultValue={employee?.name.split(' ')[1] || ""} className="bg-white border-slate-200" />
            </div>
          </div>

          {/* Información Familiar */}
          <div className="flex flex-col border-t border-slate-100 pt-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <div className="bg-teal-50 p-1.5 rounded-md text-teal-600">
                  <Users className="w-4 h-4" />
                </div>
                Información Familiar
              </h3>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-600">Es padre/madre?</span>
                <div
                  onClick={() => setIsPadreMadre(!isPadreMadre)}
                  className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors ${isPadreMadre ? 'bg-[#0061bd]' : 'bg-slate-300'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${isPadreMadre ? 'left-5' : 'left-1'}`}></div>
                </div>
              </div>
            </div>

            {/* Campos Condicionales Hijos */}
            {isPadreMadre && (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 animate-in fade-in slide-in-from-top-4 duration-300">
                <div className="space-y-1.5 md:col-span-1">
                  <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">NOMBRE DEL HIJO</Label>
                  <Input placeholder="Nombre completo del hijo" className="bg-white border-slate-200" />
                </div>
                <div className="space-y-1.5 md:col-span-1">
                  <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">EDAD</Label>
                  <Input placeholder="Edad" className="bg-white border-slate-200" />
                </div>
                <div className="space-y-1.5 md:col-span-1">
                  <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">DNI DEL HIJO</Label>
                  <Input placeholder="Nro de DNI" className="bg-white border-slate-200" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-slate-100 p-6 bg-slate-50 flex justify-end items-center gap-4">
          <button onClick={() => onClose(false)} className="text-sm font-bold text-slate-600 hover:text-slate-900">
            Cancelar
          </button>
          <Button onClick={() => onClose(false)} className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold h-10 px-6 rounded-lg shadow-md flex items-center gap-2">
            {isEditing ? 'Guardar Cambios' : 'Registrar Empleado'} <UserCheck className="w-4 h-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
