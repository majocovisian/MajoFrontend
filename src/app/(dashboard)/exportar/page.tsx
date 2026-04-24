"use client"
import * as React from "react"
import { FileSpreadsheet, Info, ChevronRight, Share2, CornerDownRight, Loader2, FileText } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"

export default function ExportarExcelPage() {
  const [isExporting, setIsExporting] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  // Lógica simulada de exportación
  const handleDownload = () => {
    setIsExporting(true);
    setProgress(0);

    // Simulamos el progreso de carga
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsExporting(false);
            // Aquí dispararías la descarga real del archivo
          }, 1000);
          return 100;
        }
        return prev + 5;
      });
    }, 150);
  };

  return (
    <div className="relative w-full h-[calc(100vh-70px)] px-10 py-8 font-inter overflow-y-auto no-scrollbar bg-transparent text-foreground">
      
      <div className="relative z-10 max-w-5xl mx-auto space-y-6 flex flex-col w-full pb-10">

        {/* ENCABEZADO */}
        <div className="flex justify-between items-center border-b pb-2 border-white/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg text-white border border-white/20 shadow-md">
              <FileSpreadsheet size={20} />
            </div>
            <div className="text-left">
              <h2 className="text-2xl font-black text-[#40a9ff] uppercase tracking-tighter drop-shadow-md">
                Exportar Excel
              </h2>
              <p className="text-[10px] font-bold text-white italic opacity-80 uppercase">Majo Covisian Group</p>
            </div>
          </div>
          <div className="text-right">
            <h3 className="text-xl font-black text-[#40a9ff] drop-shadow-md leading-none">9:00 AM</h3>
            <p className="text-[8px] font-black text-white/60 uppercase tracking-widest mt-1">20 de febrero del 2026</p>
          </div>
        </div>

        {/* CARD CENTRAL */}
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
            onClick={handleDownload}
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
                <Info size={18} className="text-slate-400" /> Exportacion diaria
              </h3>
              <ul className="space-y-4">
                {["Descarga asistencia del día.", "Incluye horas de entrada, salida y descansos.", "\"F\" = sin registro."].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[12px] font-bold text-slate-500 leading-tight">
                    <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-slate-300 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      </div>

      {/* MODAL DE PROGRESO (EL QUE PEDISTE) */}
      <Dialog open={isExporting} onOpenChange={setIsExporting}>
        <DialogContent className="sm:max-w-[450px] p-10 rounded-[2rem] border-none shadow-2xl flex flex-col items-center">
          <div className="relative mb-6">
            <div className="bg-green-100 p-6 rounded-3xl">
                <FileText size={60} className="text-green-600" strokeWidth={1.5} />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-[#4e81ee] p-1.5 rounded-full text-white shadow-lg animate-spin-slow">
                <Loader2 size={16} />
            </div>
          </div>

          <DialogHeader className="space-y-2">
            <DialogTitle className="text-xl font-black text-slate-800 text-center uppercase tracking-tight">
              Generando archivo Excel...
            </DialogTitle>
            <p className="text-xs font-semibold text-slate-400 text-center">
              Descargando reporte de asistencia 20/02/26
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
    </div>
  )
}