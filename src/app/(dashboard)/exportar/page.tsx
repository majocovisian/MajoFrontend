"use client"
import * as React from "react"
import { FileSpreadsheet, FileText, Loader2, LayoutGrid } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function ExportarExcelPage() {
  const [isExporting, setIsExporting] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  const handleDownload = () => {
    setIsExporting(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setIsExporting(false), 800);
          return 100;
        }
        return prev + 10;
      });
    }, 80);
  };

  return (
    // Reducimos el espaciado global al mínimo
    <div className="max-w-[1400px] mx-auto px-6 py-3 space-y-2 animate-in fade-in duration-500">

      {/* HEADER COMPACTO */}
      <div className="flex justify-between items-center border-b pb-1 border-white/10">
        <div className="flex items-center gap-2">
          <div className="p-1 bg-white/10 backdrop-blur-md rounded-lg text-white border border-white/10">
            <LayoutGrid size={16} />
          </div>
          <div>
            <h1 className="text-lg font-black text-[#40a9ff] uppercase tracking-tighter leading-none">
              EXPORTAR EXCEL
            </h1>
            <p className="text-[8px] font-bold text-slate-200 opacity-70 uppercase tracking-widest leading-none mt-0.5">
              Majo Covisian Group
            </p>
          </div>
        </div>
        <div className="text-right">
          <h3 className="text-lg font-black text-[#40a9ff] leading-none">8:45 AM</h3>
          <p className="text-[8px] font-bold text-white uppercase tracking-widest mt-0.5">20 de mayo del 2026</p>
        </div>
      </div>

      {/* CARD PRINCIPAL ULTRA COMPACTA */}
      <Card className="bg-white rounded-[1.5rem] shadow-2xl border-none py-13 px-12 flex flex-col items-center space-y-4 max-w-4xl mx-auto w-full">
        <div className="text-center">
          <h2 className="text-3xl font-black text-[#0070D2] uppercase tracking-tighter leading-none">
            EXPORTAR EXCEL
          </h2>
          <p className="text-[11px] font-bold text-slate-400 mt-1">
            Descargar reportes mensuales en Excel
          </p>
        </div>

        {/* SELECTOR DE MES */}
        <div className="flex items-center justify-center gap-3 w-full">
          <label className="text-[10px] font-black text-slate-600 uppercase">
            Seleccionar mes:
          </label>
          <Select defaultValue="feb26">
            <SelectTrigger className="w-[180px] h-7 bg-slate-100 border-none rounded-lg text-[10px] font-bold text-slate-600">
              <SelectValue placeholder="Seleccionar mes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="jan26">Enero de 2026</SelectItem>
              <SelectItem value="feb26">Febrero de 2026</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* BOTÓN DE DESCARGA */}
        <Button
          onClick={handleDownload}
          className="bg-[#4a80e1] hover:bg-[#3b6cd8] text-white font-black text-[10px] px-6 h-10 rounded-lg shadow-lg gap-3 transition-all active:scale-95 uppercase tracking-widest"
        >
          <div className="bg-[#44c35e] p-1 rounded shadow-sm">
            <FileSpreadsheet size={14} className="text-white" strokeWidth={3} />
          </div>
          DESCARGAR EXCEL
        </Button>

        {/* CAJA DE INFO AJUSTADA */}
        <div className="w-full pt-1">
          <div className="bg-[#f3f4f6] rounded-[1.2rem] p-5 border border-slate-100">
            <h3 className="text-xl font-black text-slate-800 mb-2 uppercase tracking-tight leading-none">
              Exportación Mensual
            </h3>
            <ul className="space-y-1.5">
              {[
                "Descarga asistencia del mes seleccionado.",
                "Incluye entradas, salidas y descansos.",
                "\"F\" = sin registro."
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
                  <div className="h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>

      {/* MODAL PROGRESO */}
      <Dialog open={isExporting} onOpenChange={setIsExporting}>
        <DialogHeader>
          <DialogTitle className="sr-only">
            Generando archivo Excel
          </DialogTitle>
        </DialogHeader>
        <DialogContent className="sm:max-w-[350px] p-6 rounded-[1.5rem] border-none shadow-2xl flex flex-col items-center">
          <div className="relative mb-3">
            <div className="bg-green-100 p-4 rounded-xl">
              <FileText size={30} className="text-green-600" strokeWidth={2.5} />
            </div>
            <div className="absolute -bottom-1 -right-1 bg-[#4a80e1] p-1 rounded-full text-white shadow-lg animate-spin">
              <Loader2 size={12} />
            </div>
          </div>
          <div className="text-center mb-4">
            <h4 className="text-sm font-black text-slate-800 uppercase leading-none">Generando archivo...</h4>
          </div>
          <div className="w-full space-y-2">
            <Progress value={progress} className="h-1 bg-slate-100" />
            <div className="flex justify-between items-center text-[8px] font-black text-slate-400 uppercase">
              <span>PROCESANDO</span>
              <span className="text-[#4a80e1]">{progress}%</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}