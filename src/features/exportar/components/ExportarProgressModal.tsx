// src/features/exportar/components/ExportarProgressModal.tsx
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

// ✅✅ Mapa estático (se crea 1 sola vez) + caso practicantes
const TITULOS: Record<string, string> = {
  diario: "Reporte Diario de Asistencia",
  mensual: "Reporte Mensual de Asistencia",
  ventas: "Reporte de Ventas",
  practicantes: "Reporte de Practicantes",
};

export const ExportarProgressModal = React.memo(function ExportarProgressModal({
  isOpen,
  onOpenChange,
  progress,
  tipoReporte,
}: Props) {
  const titulo = TITULOS[tipoReporte] ?? "Archivo Excel";

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-10 rounded-2xl border border-slate-200 bg-white shadow-2xl flex flex-col items-center dark:border-slate-700 dark:bg-slate-900">
        <div className="relative mb-6">
          <div className="bg-green-100 dark:bg-green-900/30 p-6 rounded-3xl">
            <FileText size={60} className="text-green-600 dark:text-green-400" strokeWidth={1.5} />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-[#004a99] p-1.5 rounded-full text-white shadow-lg animate-spin">
            <Loader2 size={16} />
          </div>
        </div>

        <DialogHeader className="space-y-2">
          <DialogTitle className="text-xl font-black text-slate-800 dark:text-white text-center uppercase tracking-tight">
            Generando {titulo}...
          </DialogTitle>
          <p className="text-xs font-semibold text-slate-400 text-center">
            Preparando archivo Excel con los datos solicitados
          </p>
        </DialogHeader>

        <div className="w-full mt-10 space-y-4">
          <Progress value={progress} className="h-2 bg-slate-100 dark:bg-slate-800" />
          <div className="flex justify-between items-center px-1">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              PROCESANDO DATOS
            </span>
            <span className="text-[10px] font-black text-[#004a99] dark:text-[#5C9DFF]">
              {progress}%
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
});