"use client"
import * as React from "react"
import { 
  ChevronLeft, ChevronRight, Pencil, BarChart3, Users, Clock, XCircle, FileSpreadsheet
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function EstadisticasFinalPage() {
  const [fecha, setFecha] = React.useState(new Date(2025, 9)); // Octubre 2025

  const meses = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
  ];

  const cambiarMes = (offset: number) => {
    setFecha(new Date(fecha.setMonth(fecha.getMonth() + offset)));
  };

  // Datos mock exactos de la imagen
  const eventos = [
    { dia: 2, valor: "6:48", tipo: "asistencia" },
    { dia: 8, valor: "Falta", tipo: "tardanza" },
    { dia: 15, valor: "Falta", tipo: "falta" },
    { dia: 16, valor: "Falta", tipo: "falta", hoy: true, badge: 3 },
    { dia: 17, valor: "6:30", tipo: "asistencia", sub: "Familia mendoza", badge: 2 },
    { dia: 30, items: [{v: "StarUp Digital", t: "asistencia"}, {v: "Empresa InnovaTech", t: "tardanza"}], badge: 2 },
    { dia: 1, mesSiguiente: true, valor: "Feriado", tipo: "feriado", badge: 1 },
  ];

  return (
    <div className="max-w-[1450px] mx-auto p-4 space-y-4 animate-in fade-in duration-500">
      
      {/* HEADER COMPACTO */}
      <div className="flex justify-between items-center border-b pb-2 border-white/10">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-white/10 backdrop-blur-md rounded-[5px] text-white border border-white/20">
            <BarChart3 size={18} />
          </div>
          <h1 className="text-xl font-black text-[#40a9ff] uppercase tracking-tighter">Estadísticas</h1>
        </div>
        <div className="text-right text-white">
          <h3 className="text-xl font-black text-[#40a9ff] leading-none">4:34 PM</h3>
          <p className="text-[8px] font-black opacity-60 uppercase tracking-widest mt-1">01 de mayo del 2026</p>
        </div>
      </div>

      {/* FILTROS (DISEÑO IMAGEN ANTERIOR) */}
      <div className="bg-white rounded-[5px] p-2 shadow-sm border border-slate-200 flex flex-wrap items-center gap-3">
        <Select><SelectTrigger className="h-8 w-[150px] rounded-[5px] text-[10px] font-medium border-slate-300 text-slate-500"><SelectValue placeholder="Tipo de empleado" /></SelectTrigger></Select>
        <Select><SelectTrigger className="h-8 w-[130px] rounded-[5px] text-[10px] font-medium border-slate-300 text-slate-500"><SelectValue placeholder="Categoria" /></SelectTrigger></Select>
        <Select><SelectTrigger className="h-8 w-[150px] rounded-[5px] text-[10px] font-medium border-slate-300 text-slate-500"><SelectValue placeholder="Empleado" /></SelectTrigger></Select>
        <div className="flex items-center gap-1">
          <Select><SelectTrigger className="h-8 w-16 rounded-[5px] text-[10px] border-slate-300"><SelectValue placeholder="Año"/></SelectTrigger></Select>
          <Select><SelectTrigger className="h-8 w-16 rounded-[5px] text-[10px] border-slate-300"><SelectValue placeholder="Mes"/></SelectTrigger></Select>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500 ml-auto">
          <span>Desde</span>
          <div className="px-2 py-1.5 border border-slate-300 rounded-[5px] bg-white text-[9px]">01/01/2025</div>
          <span>hasta</span>
          <div className="px-2 py-1.5 border border-slate-300 rounded-[5px] bg-white text-[9px]">01/01/2025</div>
        </div>
      </div>

      {/* CARDS (ALTURA REDUCIDA) */}
      <div className="grid grid-cols-5 gap-3">
        {[
          { t: "Asistencias", v: "19", i: "📅", bg: "bg-cyan-50" },
          { t: "Tardanzas", v: "15", i: "🕒", bg: "bg-lime-50" },
          { t: "Faltas", v: "1", i: "❌", bg: "bg-red-50" },
          { t: "Tiempo Tardanza", v: "1:20", i: "⏲️", bg: "bg-cyan-50" },
          { t: "T. Baño Excedido", v: "2:44", i: "🚻", bg: "bg-purple-50" },
        ].map((s, idx) => (
          <Card key={idx} className="border-none shadow-sm rounded-[5px] py-2 bg-white flex flex-col items-center justify-center h-[100px]">
            <div className={`w-8 h-8 rounded-full ${s.bg} flex items-center justify-center text-sm mb-1`}>{s.i}</div>
            <div className="text-xl font-black text-slate-800 leading-none">{s.v}</div>
            <div className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-tighter text-center">{s.t}</div>
          </Card>
        ))}
      </div>

      {/* CALENDARIO REDUCIDO (DISEÑO IMAGEN FINAL) */}
      <Card className="bg-white rounded-[5px] shadow-xl border-none overflow-hidden flex flex-col">
        <div className="px-6 py-3 flex justify-between items-center bg-white border-b border-slate-50">
          <div className="flex items-center gap-1">
             <Button onClick={() => cambiarMes(-1)} variant="ghost" size="icon" className="h-7 w-7"><ChevronLeft size={18}/></Button>
             <h2 className="text-lg font-bold text-slate-800 lowercase first-letter:uppercase min-w-[150px] text-center">
               {meses[fecha.getMonth()]} de {fecha.getFullYear()}
             </h2>
             <Button onClick={() => cambiarMes(1)} variant="ghost" size="icon" className="h-7 w-7"><ChevronRight size={18}/></Button>
          </div>
          <Tabs defaultValue="mes" className="bg-slate-50 p-0.5 rounded-lg border border-slate-100 h-8">
            <TabsList className="bg-transparent h-7 gap-1">
              {["Dia", "Semana", "Mes", "Trimestral"].map(t => (
                <TabsTrigger key={t} value={t.toLowerCase()} className="rounded-md px-4 text-[10px] font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  {t}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/30">
          {["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"].map(d => (
            <div key={d} className="py-2 text-center text-[10px] font-bold text-slate-400 tracking-widest">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 border-t border-slate-100">
          {Array.from({ length: 35 }).map((_, i) => {
            const diaNum = i - 3; 
            const esMesActual = diaNum > 0 && diaNum <= 31;
            const info = eventos.find(e => e.dia === (esMesActual ? diaNum : (i === 32 ? 1 : null)));
            
            return (
              <div key={i} className={`min-h-[85px] p-2 flex flex-col gap-1 transition-all hover:bg-slate-50/50 group relative
                ${info?.hoy ? 'ring-2 ring-inset ring-cyan-400 bg-cyan-50/5' : ''}`}>
                
                <div className="flex justify-between items-start leading-none">
                  <span className={`text-[12px] font-bold ${esMesActual ? 'text-slate-400' : 'text-slate-200'}`}>
                    {esMesActual ? diaNum : (i < 4 ? 30 : (i > 31 ? i-31 : ""))}
                  </span>
                  {info?.badge && (
                    <div className="bg-cyan-400 text-white text-[9px] font-black h-4 w-4 rounded-full flex items-center justify-center shadow-sm">
                      {info.badge}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-1 overflow-hidden">
                  {info?.items ? info.items.map((it, idx) => (
                    <Tag key={idx} valor={it.v} tipo={it.t} />
                  )) : info && (
                    <>
                      <Tag valor={info.valor} tipo={info.tipo} />
                      {info.sub && (
                        <div className="bg-emerald-50 text-emerald-600 text-[8px] font-black px-2 py-0.5 rounded-sm border-l-2 border-emerald-400 truncate uppercase">
                          {info.sub}
                        </div>
                      )}
                    </>
                  )}
                </div>
                {esMesActual && (
                  <button className="absolute bottom-1 right-1 opacity-0 group-hover:opacity-100"><Pencil size={11} className="text-orange-400" /></button>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function Tag({ valor, tipo }: { valor: string, tipo: string }) {
  const estilos = {
    asistencia: "bg-emerald-100 text-emerald-600 border-emerald-400",
    tardanza: "bg-amber-100 text-amber-600 border-amber-400",
    falta: "bg-rose-100 text-rose-600 border-rose-400",
    feriado: "bg-blue-100 text-blue-600 border-blue-400",
  };
  return (
    <div className={`text-[8px] font-black px-2 py-0.5 rounded-sm border-l-2 shadow-sm uppercase tracking-tighter truncate ${estilos[tipo as keyof typeof estilos]}`}>
      {valor}
    </div>
  );
}