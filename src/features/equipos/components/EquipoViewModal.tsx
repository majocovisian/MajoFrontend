import { Button } from "@/components/ui/button";
import { X, Briefcase, Shield, UserCheck, Users } from "lucide-react";
import type { EmpleadoEquipo } from "@/types/equipo.types";

interface EquipoViewModalProps {
  emp: EmpleadoEquipo;
  onClose: () => void;
}

export function EquipoViewModal({ emp, onClose }: EquipoViewModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-50 rounded-lg">
              <Users className="w-4 h-4 text-[#0061bd]" />
            </div>
            <h2 className="text-base font-bold text-slate-800">Información del empleado</h2>
          </div>
          <button aria-label="Cerrar modal" title="Cerrar modal" onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        {/* Contenido */}
        <div className="p-6 space-y-5">
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
            <div className="h-14 w-14 rounded-xl bg-amber-100 flex items-center justify-center text-amber-800 font-black text-lg flex-shrink-0">
              {emp.name.substring(0, 2)}
            </div>
            <div>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Detalles del Perfil</p>
              <p className="font-black text-slate-800 text-sm leading-tight">{emp.name}</p>
              <div className="flex items-center gap-1 mt-1">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                <span className="text-[10px] font-semibold text-green-600">Activo</span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-50 rounded-lg mt-0.5">
              <Briefcase className="w-4 h-4 text-[#0061bd]" />
            </div>
            <div>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Cargo</p>
              <p className="text-sm font-semibold text-slate-800">{emp.puesto}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 bg-purple-50 rounded-lg mt-0.5">
              <Shield className="w-4 h-4 text-purple-500" />
            </div>
            <div>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Campaña</p>
              <p className="text-sm font-semibold text-slate-800">{emp.campania}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 bg-green-50 rounded-lg mt-0.5">
              <UserCheck className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Supervisor Asignado</p>
              <p className="text-sm font-semibold text-slate-800">{emp.supervisor}</p>
            </div>
          </div>
        </div>

        <div className="px-6 pb-6">
          <Button onClick={onClose} className="w-full bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-xl h-10">
            Cerrar
          </Button>
        </div>
      </div>
    </div>
  );
}
