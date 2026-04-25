"use client"

import React, { useState, useMemo, useRef } from "react"
import {
  Upload, Eye, Edit, Trash2, Banknote
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"

// Importación desde tu archivo con los 10 registros
import { recibosHonorarios as initialData } from "@/data/recibosMock"

export default function RecibosPage() {
  const [data, setData] = useState(initialData)
  const [filtroEmpleado, setFiltroEmpleado] = useState("todos")
  const [filtroMes, setFiltroMes] = useState("todos")
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  // --- GENERACIÓN DINÁMICA DE OPCIONES PARA FILTROS ---
  const listaEmpleados = useMemo(() => {
    const nombres = initialData.map(r => r.empleado)
    return ["todos", ...Array.from(new Set(nombres))]
  }, [])

  const listaMeses = useMemo(() => {
    const meses = initialData
      .filter(r => r.fecha !== "---")
      .map(r => {
        const partes = r.fecha.split('/')
        return `/${partes[1]}/${partes[2]}` // Extrae /MM/YY
      })
    return ["todos", ...Array.from(new Set(meses))]
  }, [])

  // --- LÓGICA DE FILTRADO ---
  const datosFiltrados = useMemo(() => {
    return data.filter(recibo => {
      const coincideNombre = filtroEmpleado === "todos" || recibo.empleado === filtroEmpleado
      const coincideMes = filtroMes === "todos" || (recibo.fecha !== "---" && recibo.fecha.includes(filtroMes))
      return coincideNombre && coincideMes
    })
  }, [data, filtroEmpleado, filtroMes])

  // --- FUNCIONES DE ACCIÓN ---
  const handleVerDoc = (fileUrl?: string) => {
    if (fileUrl) {
      window.open(fileUrl, '_blank')
    } else {
      alert("No hay un documento físico vinculado. Sube uno primero para verlo.")
    }
  }

  const iniciarSubida = (id: number) => {
    setSelectedId(id)
    fileInputRef.current?.click()
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && selectedId !== null) {
      const tempUrl = URL.createObjectURL(file)
      setData(prev => prev.map(r => 
        r.id === selectedId 
          ? { ...r, estado: "Subido", fileUrl: tempUrl, fecha: new Date().toLocaleDateString('es-ES', {year:'2-digit', month:'2-digit', day:'2-digit'}) } 
          : r
      ))
      alert(`Archivo "${file.name}" subido correctamente.`)
      setSelectedId(null)
      event.target.value = ""
    }
  }

  const getEstadoBadge = (estado: string) => {
    const baseClass = "border-none shadow-none font-[1000] py-1 px-3 rounded-full flex items-center w-fit mx-auto text-[10px]";
    if (estado === "Subido") return <Badge className={`${baseClass} bg-green-100 text-green-700`}><div className="h-1.5 w-1.5 rounded-full bg-green-500 mr-2" /> SUBIDO</Badge>;
    if (estado === "En Proceso") return <Badge className={`${baseClass} bg-blue-100 text-blue-700`}><div className="h-1.5 w-1.5 rounded-full bg-blue-500 mr-2" /> EN PROCESO</Badge>;
    return <Badge className={`${baseClass} bg-orange-100 text-orange-600`}><div className="h-1.5 w-1.5 rounded-full bg-orange-500 mr-2" /> NO SUBIDO</Badge>;
  }

  return (
    <div className="px-8 pb-8 w-full max-w-7xl mx-auto space-y-4 animate-in fade-in duration-700 mt-[-20px]">
      <input type="file" ref={fileInputRef} className="hidden" accept=".pdf,image/*" onChange={handleFileChange} />

      {/* HEADER SUPERIOR (FUERA DEL CRISTAL) */}
      <div className="flex justify-between items-start pb-2">
        <div className="flex items-center gap-4">
          <div className="text-slate-700"><Banknote size={52} strokeWidth={1.2} /></div>
          <div>
            <h1 className="text-[32px] font-[1000] text-[#0089bd] leading-none uppercase">Recibos por Honorarios</h1>
            <p className="text-[14px] font-bold text-slate-800 mt-1">Bienvenido, Keneth David</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-[32px] font-[1000] text-[#0089bd] leading-none">8:45 AM</h2>
          <p className="text-[12px] font-bold text-slate-500 mt-1 uppercase">20 de febrero del 2026</p>
        </div>
      </div>

      <div className="h-[1px] w-full bg-slate-300/60 mb-4" />

      {/* CONTENEDOR CRISTAL */}
      <div className="bg-white/30 backdrop-blur-xl rounded-[45px] p-10 shadow-2xl border border-white/40">
        
        {/* TÍTULOS CENTRALES RESTAURADOS */}
        <div className="text-center mb-10">
          <h2 className="text-[44px] font-[1000] text-[#0089bd] tracking-tighter uppercase leading-none">
            Recibos por Honorarios
          </h2>
          <p className="text-[16px] font-black text-slate-800 mt-2">
            Verifica los pagos de recibos
          </p>
        </div>

        {/* BARRA DE FILTROS */}
        <div className="flex justify-center mb-10">
          <div className="bg-white rounded-2xl p-4 shadow-xl border border-slate-100 flex items-center gap-8 px-10">
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Empleado:</p>
              <Select onValueChange={setFiltroEmpleado} value={filtroEmpleado}>
                <SelectTrigger className="w-[220px] border-none font-bold text-slate-700 h-8 p-0 focus:ring-0 uppercase">
                  <SelectValue placeholder="Seleccionar" />
                </SelectTrigger>
                <SelectContent>
                  {listaEmpleados.map(emp => (
                    <SelectItem key={emp} value={emp} className="font-bold uppercase text-[11px]">
                      {emp === "todos" ? "Todos los integrantes" : emp}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="h-8 w-[1px] bg-slate-200" />
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mes:</p>
              <Select onValueChange={setFiltroMes} value={filtroMes}>
                <SelectTrigger className="w-[160px] border-none font-bold text-slate-700 h-8 p-0 focus:ring-0">
                  <SelectValue placeholder="Seleccionar" />
                </SelectTrigger>
                <SelectContent>
                  {listaMeses.map(mes => (
                    <SelectItem key={mes} value={mes} className="font-bold uppercase text-[11px]">
                      {mes === "todos" ? "Todos los meses" : `Mes ${mes}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* TABLA BLANCA SÓLIDA */}
        <div className="rounded-[24px] overflow-hidden shadow-2xl border border-slate-200 bg-white">
          <Table>
            <TableHeader className="bg-[#0052a1]">
              <TableRow className="border-none">
                <TableHead className="text-white font-[1000] text-[10px] uppercase p-5 tracking-widest">Empleado</TableHead>
                <TableHead className="text-white font-[1000] text-[10px] uppercase text-center tracking-widest">Estado</TableHead>
                <TableHead className="text-white font-[1000] text-[10px] uppercase text-center tracking-widest">Fecha</TableHead>
                <TableHead className="text-white font-[1000] text-[10px] uppercase text-center tracking-widest">Acciones</TableHead>
                <TableHead className="text-white font-[1000] text-[10px] uppercase"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="bg-white">
              {datosFiltrados.map((recibo) => (
                <TableRow key={recibo.id} className="border-slate-100 hover:bg-slate-50 transition-colors">
                  <TableCell className="font-[1000] text-[11px] text-slate-700 p-5 uppercase">{recibo.empleado}</TableCell>
                  <TableCell>{getEstadoBadge(recibo.estado)}</TableCell>
                  <TableCell className="text-center font-black text-slate-500 text-[11px]">{recibo.fecha}</TableCell>
                  <TableCell>
                    <div className="flex justify-center gap-2">
                      <Button 
                        onClick={() => handleVerDoc(recibo.fileUrl)}
                        variant="ghost" 
                        size="icon" 
                        className={`h-8 w-8 rounded-full ${recibo.fileUrl ? "text-cyan-600 hover:bg-cyan-50" : "text-slate-300 cursor-not-allowed"}`}
                      >
                        <Eye size={16}/>
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-orange-500 hover:bg-orange-50 rounded-full"><Edit size={16}/></Button>
                      <Button onClick={() => setData(data.filter(r => r.id !== recibo.id))} variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-50 rounded-full"><Trash2 size={16}/></Button>
                    </div>
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    <Button 
                      onClick={() => iniciarSubida(recibo.id)}
                      className={`rounded-full h-8 w-[125px] text-[9px] font-[1000] uppercase shadow-md transition-all ${
                        recibo.estado === "Subido" ? "bg-slate-800 text-white" : "bg-[#5b8def] hover:bg-[#4a7ad8]"
                      }`}
                    >
                      <Upload className="mr-1.5 h-3 w-3" /> {recibo.estado === "Subido" ? "Reemplazar" : "Subir archivo"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}