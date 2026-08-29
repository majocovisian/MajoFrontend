import * as React from "react";
import { FileText, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";

interface Props {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  progress: number;
  tipoReporte: string;
}

export function ExportarProgressModal({
  isOpen,
  onOpenChange,
  progress,
  tipoReporte,
}: Props) {
  const getTituloReporte = () => {
    switch (tipoReporte) {
      case "diario":
        return "Reporte Diario de Asistencia";
      case "mensual":
        return "Reporte Mensual de Asistencia";
      case "ventas":
        return "Reporte de Ventas";
      default:
        return "Archivo Excel";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      {/* Ancho reducido de sm:max-w-112.5 a sm:max-w-sm para que se vea proporcionado */}
      <DialogContent className="sm:max-w-sm p-10 rounded-4xl border-none shadow-2xl flex flex-col items-center">
        <div className="relative mb-6">
          <div className="bg-green-100 p-6 rounded-3xl">
            <FileText size={60} className="text-green-600" strokeWidth={1.5} />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-[#4e81ee] p-1.5 rounded-full text-white shadow-lg animate-spin">
            <Loader2 size={16} />
          </div>
        </div>

        <DialogHeader className="space-y-2">
          <DialogTitle className="text-xl font-black text-slate-800 text-center uppercase tracking-tight">
            Generando {getTituloReporte()}...
          </DialogTitle>
          <p className="text-xs font-semibold text-slate-400 text-center">
            Preparando archivo Excel con los datos solicitados
          </p>
        </DialogHeader>

        <div className="w-full mt-10 space-y-4">
          <Progress value={progress} className="h-2 bg-slate-100" />
          <div className="flex justify-between items-center px-1">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              PROCESANDO DATOS
            </span>
            <span className="text-[10px] font-black text-[#4e81ee]">
              {progress}%
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
