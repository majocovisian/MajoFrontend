"use client"
import * as React from "react"
import { 
  BarChart3, Trophy, Wallet, 
  ChevronDown, UserCheck 
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"

export default function RankingEmpleadosPage() {
  return (
    <div className="max-w-[1250px] mx-auto p-4 space-y-6 animate-in fade-in duration-500">
      
      {/* HEADER COMPACTO */}
      <div className="flex justify-between items-start border-b pb-4 border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg text-white border border-white/10 shadow-lg">
            <BarChart3 size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-[#40a9ff] uppercase tracking-tighter leading-none">
              Ranking de Empleados
            </h1>
            <p className="text-[11px] font-bold text-white italic opacity-80 mt-1">
              Lista de tareas por realizar • Desempeño Mensual
            </p>
          </div>
        </div>
        <div className="text-right text-white">
          <h3 className="text-3xl font-black text-[#40a9ff] drop-shadow-md leading-none">9:00 AM</h3>
          <p className="text-[10px] font-black uppercase tracking-widest mt-1">20 de febrero del 2026</p>
        </div>
      </div>

      {/* FILTRO DE CAMPAÑA */}
      <div className="flex justify-start">
        <Select defaultValue="todas">
          <SelectTrigger className="w-[200px] h-9 bg-white border-none rounded-lg text-xs font-bold text-slate-600 shadow-lg">
            <SelectValue placeholder="Todas las Campañas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas las Campañas</SelectItem>
            <SelectItem value="ventas">Ventas Directas</SelectItem>
            <SelectItem value="cuentas">Cuentas Clave</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* SECCIÓN DE RANKINGS (2 COLUMNAS) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* RANKING ASISTENCIA */}
        <RankingTable 
          title="Ranking de Mejor Asistencia" 
          icon={UserCheck} 
          metricLabel="ASISTENCIAS"
          color="blue"
          data={[
            { pos: 1, nombre: "Carlos Ruiz", metric: "100%", area: "Ventas", avatar: "https://i.pravatar.cc/150?u=carlos" },
            { pos: 2, nombre: "Ana Belén", metric: "98%", area: "Marketing", avatar: "https://i.pravatar.cc/150?u=ana" },
            { pos: 3, nombre: "Luis Sosa", metric: "97%", area: "IT", avatar: "https://i.pravatar.cc/150?u=luis", highlight: true },
            { pos: 4, nombre: "Marta Gómez", metric: "95%", area: "RH", avatar: "https://i.pravatar.cc/150?u=marta" },
            { pos: 5, nombre: "Jorge Rivas", metric: "94%", area: "Logística", avatar: "https://i.pravatar.cc/150?u=jorge" },
            { pos: 6, nombre: "Elena Sanz", metric: "93%", area: "Ventas", avatar: "https://i.pravatar.cc/150?u=elena" },
          ]}
        />

        {/* RANKING VENTAS */}
        <RankingTable 
          title="Ranking de Mejores Ventas" 
          icon={Wallet} 
          metricLabel="VENTAS"
          color="emerald"
          data={[
            { pos: 1, nombre: "Roberto Díaz", metric: "$12,450", area: "Ventas Directas", avatar: "https://i.pravatar.cc/150?u=roberto" },
            { pos: 2, nombre: "Sandra Ruiz", metric: "$10,200", area: "Cuentas Clave", avatar: "https://i.pravatar.cc/150?u=sandra" },
            { pos: 3, nombre: "Mateo López", metric: "$9,850", area: "Ventas Directas", avatar: "https://i.pravatar.cc/150?u=mateo", highlight: true },
            { pos: 4, nombre: "Lucía Marín", metric: "$8,200", area: "Marketing", avatar: "https://i.pravatar.cc/150?u=lucia" },
            { pos: 5, nombre: "Daniel G.", metric: "$7,400", area: "Ventas Directas", avatar: "https://i.pravatar.cc/150?u=daniel" },
            { pos: 6, nombre: "Julia Chen", metric: "$6,900", area: "Cuentas Clave", avatar: "https://i.pravatar.cc/150?u=julia" },
          ]}
        />
      </div>

      {/* FOOTER DE ESTADÍSTICAS (KPIs INFERIORES) */}
      <div className="bg-[#0061BD] rounded-2xl p-4 flex justify-around items-center shadow-2xl border border-white/10">
        <div className="text-center">
          <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest">Promedio Asistencia</p>
          <h2 className="text-2xl font-black text-white italic">94.2%</h2>
        </div>
        <div className="h-10 w-[1px] bg-white/20" />
        <div className="text-center">
          <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest">Ventas Totales</p>
          <h2 className="text-2xl font-black text-white italic">$184.5k</h2>
        </div>
        <div className="h-10 w-[1px] bg-white/20" />
        <div className="text-center space-y-1">
          <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest">Meta Mensual</p>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-black text-white italic">82%</h2>
            <div className="w-24 bg-white/20 h-1.5 rounded-full overflow-hidden">
               <div className="bg-white h-full w-[82%]" />
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}

function RankingTable({ title, icon: Icon, metricLabel, data, color }: any) {
  return (
    <Card className="bg-white rounded-[2rem] shadow-2xl overflow-hidden border-none flex flex-col h-fit">
      <div className="p-5 flex justify-between items-center bg-slate-50/50">
        <div className="flex items-center gap-2">
          <Icon size={18} className={color === 'blue' ? 'text-blue-500' : 'text-emerald-500'} />
          <h2 className="text-[14px] font-black text-slate-700 uppercase tracking-tight">{title}</h2>
        </div>
        <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">Octubre 2026</span>
      </div>

      <div className="px-4">
        <table className="w-full">
          <thead>
            <tr className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
              <th className="py-3 text-left pl-2">POS</th>
              <th className="py-3 text-left">FOTO</th>
              <th className="py-3 text-left">NOMBRE</th>
              <th className="py-3 text-left">{metricLabel}</th>
              <th className="py-3 text-left">ÁREA/EQUIPO</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row: any, i: number) => (
              <tr key={i} className={`group transition-colors border-b border-slate-50 last:border-none ${row.highlight ? 'bg-slate-50/50' : ''}`}>
                <td className="py-3 pl-2">
                  {row.pos === 1 ? (
                    <Trophy size={16} className="text-amber-500" />
                  ) : (
                    <span className={`text-[12px] font-black ${row.highlight ? 'text-red-500' : 'text-slate-400'}`}>{row.pos}</span>
                  )}
                </td>
                <td className="py-2">
                  <Avatar className="h-8 w-8 border border-slate-200">
                    <AvatarImage src={row.avatar} />
                    <AvatarFallback className="text-[10px]">{row.nombre[0]}</AvatarFallback>
                  </Avatar>
                </td>
                <td className="py-2">
                  <div className="text-[12px] font-black text-slate-800 leading-tight">{row.nombre.split(' ')[0]} <br/> <span className="font-bold">{row.nombre.split(' ')[1]}</span></div>
                </td>
                <td className="py-2 text-[13px] font-black italic">
                   <span className={color === 'blue' ? 'text-blue-600' : 'text-emerald-600'}>{row.metric}</span>
                </td>
                <td className="py-2 text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                  {row.area}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Button variant="ghost" className="w-full py-4 text-[11px] font-black text-blue-500 hover:bg-slate-50 uppercase tracking-widest gap-1">
        Ver más rankings <ChevronDown size={14} />
      </Button>
    </Card>
  )
}