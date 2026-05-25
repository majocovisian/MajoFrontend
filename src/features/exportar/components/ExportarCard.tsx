import * as React from "react";
import { FileSpreadsheet, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Props {
  onExport: () => void;
  isExporting: boolean;
}

export function ExportarCard({ onExport, isExporting }: Props) {
  return (
    <Card className="bg-white rounded-[2rem] shadow-1xl border border-white/50 p-16 flex flex-col items-center text-center space-y-10 shrink-0">
      <div className="space-y-4 pt-4">
        <h2 className="text-4xl font-black text-[#004a99] uppercase tracking-tighter leading-none">
          EXPORTAR EXCEL
        </h2>
        <p className="text-sm font-semibold text-slate-400 max-w-md mx-auto leading-relaxed">
          Descargar reportes diarios en Excel
        </p>
      </div>

      <Button 
        onClick={onExport}
        disabled={isExporting}
        className="bg-[#4e81ee] hover:bg-[#3b6cd8] text-white font-bold text-[11px] px-10 h-12 rounded-xl shadow-lg gap-3 transition-all hover:scale-105 active:scale-95 border-b-4 border-blue-700 uppercase tracking-widest shrink-0"
      >
        <div className="bg-green-500/90 p-1 rounded-lg shadow-inner">
          <FileSpreadsheet size={16} className="text-white" strokeWidth={2.5}/>
        </div>
        DESCARGAR REPORTE DIARIO - 20/02/26
      </Button>

      <div className="w-full max-w-2xl text-left">
        <div className="bg-slate-50/80 rounded-[1.2rem] p-8 border border-slate-100 shadow-inner relative group">
          <h3 className="text-lg font-bold text-slate-700 mb-6 flex items-center gap-2 uppercase tracking-tight">
            <Info size={18} className="text-slate-400" /> Exportación diaria
          </h3>
          <ul className="space-y-4">
            {["Descarga asistencia del día.", "Incluye horas de entrada, salida y descansos.", "\"F\" = sin registro."].map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-[12px] font-bold text-slate-500 leading-tight text-left">
                <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-slate-300 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
