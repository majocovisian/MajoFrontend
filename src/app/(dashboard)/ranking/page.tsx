"use client"
import * as React from "react"
import { BarChart3, Users, DollarSign, ChevronDown, Award } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"

const asistenciaRanking = [
  { pos: 1, nombre: "Carlos Ruiz", valor: "100%", area: "Ventas" },
  { pos: 2, nombre: "Ana Belén", valor: "98%", area: "Marketing" },
  { pos: 3, nombre: "Luis Sosa", valor: "97%", area: "IT" },
  { pos: 4, nombre: "Marta Gómez", valor: "95%", area: "RH" },
  { pos: 5, nombre: "Jorge Rivas", valor: "94%", area: "Logística" },
  { pos: 6, nombre: "Elena Sanz", valor: "93%", area: "Ventas" },
]

const ventasRanking = [
  { pos: 1, nombre: "Roberto Diaz", valor: "$12,450", area: "Ventas Directas" },
  { pos: 2, nombre: "Sandra Ruiz", valor: "$10,200", area: "Cuentas Clave" },
  { pos: 3, nombre: "Mateo López", valor: "$9,850", area: "Ventas Directas" },
  { pos: 4, nombre: "Lucía Marín", valor: "$8,200", area: "Marketing" },
  { pos: 5, nombre: "Daniel G.", valor: "$7,400", area: "Ventas Directas" },
  { pos: 6, nombre: "Julia Chen", valor: "$6,900", area: "Cuentas Clave" },
]

export default function RankingPage() {
  return (
    <div className="relative h-full w-full px-4 md:px-8 py-10 font-inter">
      <div className="relative z-10 max-w-7xl mx-auto space-y-4">
        
        {/* ENCABEZADO MÁS COMPACTO */}
        <div className="flex justify-between items-center border-b pb-2 border-white/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg text-white border border-white/20 shadow-md">
              <BarChart3 size={20} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-[#40a9ff] uppercase tracking-tighter drop-shadow-md">
                Ranking de Empleados
              </h2>
              <p className="text-[10px] font-bold text-white italic opacity-80">Lista de tareas por realizar</p>
            </div>
          </div>
          <div className="text-right">
            <h3 className="text-xl font-black text-[#40a9ff] drop-shadow-md leading-none">9:00 AM</h3>
            <p className="text-[8px] font-black text-white/60 uppercase tracking-widest mt-1">20 de febrero del 2026</p>
          </div>
        </div>

        {/* SELECT PEQUEÑO */}
        <div className="flex justify-start">
          <Select defaultValue="todas">
            <SelectTrigger className="w-[160px] bg-white text-slate-600 font-bold rounded-lg border-none shadow-md h-8 text-[11px]">
              <SelectValue placeholder="Todas las Campañas" />
            </SelectTrigger>
            <SelectContent className="rounded-lg border-none font-bold">
              <SelectItem value="todas">Todas las Campañas</SelectItem>
              <SelectItem value="ventas">Ventas</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* TABLAS DE RANKING REDUCIDAS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* TABLA ASISTENCIA */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-1">
              <Users size={14} className="text-white/80" />
              <h4 className="text-[11px] font-black text-white uppercase">Ranking Mejor Asistencia</h4>
            </div>
            <Card className="bg-white/95 border-none shadow-xl rounded-2xl overflow-hidden">
              <CardContent className="p-0">
                <table className="w-full">
                  <thead className="bg-slate-50/50">
                    <tr className="text-[9px] font-black text-slate-400 uppercase">
                      <th className="px-4 py-2">POS</th>
                      <th className="px-2 py-2 text-left">NOMBRE</th>
                      <th className="px-2 py-2">VALOR</th>
                      <th className="px-4 py-2 text-right">ÁREA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {asistenciaRanking.map((item) => (
                      <tr key={item.pos} className="border-t border-slate-50 text-[10px]">
                        <td className="px-4 py-1.5 text-center font-black">
                           {item.pos === 1 ? "🥇" : item.pos}
                        </td>
                        <td className="px-2 py-1.5 flex items-center gap-2">
                          <Avatar className="h-6 w-6"><AvatarFallback className="text-[8px]">US</AvatarFallback></Avatar>
                          <span className="font-black text-slate-700">{item.nombre}</span>
                        </td>
                        <td className="px-2 py-1.5 text-center font-black text-[#004a99]">{item.valor}</td>
                        <td className="px-4 py-1.5 text-right font-bold text-slate-300 text-[9px]">{item.area}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>

          {/* TABLA VENTAS */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-1">
              <DollarSign size={14} className="text-green-400" />
              <h4 className="text-[11px] font-black text-white uppercase">Ranking Mejores Ventas</h4>
            </div>
            <Card className="bg-white/95 border-none shadow-xl rounded-2xl overflow-hidden">
              <CardContent className="p-0">
                <table className="w-full">
                  <thead className="bg-slate-50/50">
                    <tr className="text-[9px] font-black text-slate-400 uppercase">
                      <th className="px-4 py-2">POS</th>
                      <th className="px-2 py-2 text-left">NOMBRE</th>
                      <th className="px-2 py-2">VALOR</th>
                      <th className="px-4 py-2 text-right">ÁREA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ventasRanking.map((item) => (
                      <tr key={item.pos} className="border-t border-slate-50 text-[10px]">
                        <td className="px-4 py-1.5 text-center font-black">
                           {item.pos === 1 ? "🥇" : item.pos}
                        </td>
                        <td className="px-2 py-1.5 flex items-center gap-2">
                          <Avatar className="h-6 w-6"><AvatarFallback className="text-[8px]">US</AvatarFallback></Avatar>
                          <span className="font-black text-slate-700">{item.nombre}</span>
                        </td>
                        <td className="px-2 py-1.5 text-center font-black text-green-600">{item.valor}</td>
                        <td className="px-4 py-1.5 text-right font-bold text-slate-300 text-[9px]">{item.area}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* BANNER ESTADÍSTICAS MÁS FINO */}
        <div className="bg-[#0066cc] rounded-2xl p-4 shadow-xl flex justify-around items-center gap-4 text-white border border-white/10">
          <div className="text-center">
            <p className="text-[8px] font-black text-white/60 uppercase mb-1">Promedio Asistencia</p>
            <h4 className="text-xl font-black italic">94.2%</h4>
          </div>
          <div className="text-center px-6 border-x border-white/10">
            <p className="text-[8px] font-black text-white/60 uppercase mb-1">Ventas Totales</p>
            <h4 className="text-xl font-black italic">$184.5k</h4>
          </div>
          <div className="text-center w-[180px]">
            <p className="text-[8px] font-black text-white/60 uppercase mb-1">Meta Mensual</p>
            <div className="flex items-center gap-3">
              <h4 className="text-lg font-black italic">82%</h4>
              <Progress value={82} className="h-2 flex-1 bg-white/20" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}