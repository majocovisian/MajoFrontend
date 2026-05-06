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

  const [currentTime, setCurrentTime] = React.useState(new Date())

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(clock)
  }, [])

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true })
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })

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
    <div className="relative h-auto w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">
      
      <div className="relative z-10 space-y-8 flex flex-col w-full pb-10">

        {/* ── HEADER ── */}
        <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
              Exportar Reportes
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              Descarga de registros en Excel — <span className="font-black text-[#0061bd]">Keneth David</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
            <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
          </div>
        </header>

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