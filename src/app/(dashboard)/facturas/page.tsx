"use client"

import React, { useState, useMemo, useRef, useEffect } from "react"
import {
  Upload, Eye, Edit, Trash2, FileText, Download, DownloadCloud, User
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"

interface Factura {
  id: number;
  empleado: string;
  ruc: string;
  monto: number;
  estado: string;
  fecha: string;
  fileUrl: string | null; 
}

// Mock con nombres de empleados en planilla que emiten facturas/comprobantes
const planillaFacturas = [
  { id: 1, empleado: "JUAN CARLOS RIVA", ruc: "10456789123", monto: 2500.00, estado: "Pagado", fecha: "01/05/24", fileUrl: null },
  { id: 2, empleado: "MARIA ELENA CASTRO", ruc: "10789456123", monto: 1800.00, estado: "Pendiente", fecha: "03/05/24", fileUrl: null },
  { id: 3, empleado: "RICARDO PALMA SOTO", ruc: "10234567890", monto: 3200.00, estado: "Pagado", fecha: "05/05/24", fileUrl: null },
  { id: 4, empleado: "ANA LUCIA MENDOZA", ruc: "10564738291", monto: 2100.00, estado: "Pendiente", fecha: "06/05/24", fileUrl: null },
];

export default function FacturasPlanillaPage() {
  // Simulación de rol de administrador
  const userRole = 'admin'; 
  const [data, setData] = useState<Factura[]>(planillaFacturas);
  const [filtroEmpleado, setFiltroEmpleado] = useState("todos")
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(clock)
  }, [])

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true })
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })

  // --- FILTRADO ---
  const listaNombres = useMemo(() => {
    return ["todos", ...Array.from(new Set(data.map(f => f.empleado)))]
  }, [data])

  const datosFiltrados = useMemo(() => {
    return data.filter(f => filtroEmpleado === "todos" || f.empleado === filtroEmpleado)
  }, [data, filtroEmpleado])

  // --- LÓGICA DE GESTIÓN (SUBIR / REEMPLAZAR) ---
  const iniciarSubida = (id: number) => {
    setSelectedId(id)
    fileInputRef.current?.click()
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && selectedId !== null) {
      const tempUrl = URL.createObjectURL(file)
      setData(prev => prev.map(f =>
        f.id === selectedId
          ? { ...f, estado: "Pagado", fileUrl: tempUrl, fecha: new Date().toLocaleDateString('es-PE') }
          : f
      ))
      setSelectedId(null)
      event.target.value = ""
    }
  }

  const descargarIndividual = (factura: any) => {
    if (!factura.fileUrl) return alert("No hay archivo disponible.");
    const link = document.createElement("a");
    link.href = factura.fileUrl;
    link.download = `Factura_${factura.empleado}.pdf`;
    link.click();
  }

  const getEstadoBadge = (estado: string) => {
    const baseClass = "border-none shadow-none font-[1000] py-1 px-3 rounded-full flex items-center w-fit mx-auto text-[10px]";
    return estado === "Pagado" 
      ? <Badge className={`${baseClass} bg-green-100 text-green-700`}><div className="h-1.5 w-1.5 rounded-full bg-green-500 mr-2" /> PAGADO</Badge>
      : <Badge className={`${baseClass} bg-orange-100 text-orange-600`}><div className="h-1.5 w-1.5 rounded-full bg-orange-500 mr-2" /> PENDIENTE</Badge>;
  }


  
  return (
    <div className="relative h-auto w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">
      <input type="file" ref={fileInputRef} className="hidden" accept=".pdf,image/*" onChange={handleFileChange} />

      <div className="relative z-10 space-y-8 flex flex-col w-full pb-10">
        
        {/* HEADER */}
        <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">Facturación de Planilla</h1>
            <p className="text-sm text-slate-500 font-medium">Pagos y comprobantes de personal — <span className="font-black text-[#0061bd]">MAJO COVISIAN</span></p>
          </div>
          
          <div className="flex items-center gap-4">
            <Button className="bg-[#004a99] hover:bg-[#003366] text-white gap-2 font-[1000] uppercase text-[10px] h-12 px-6 rounded-2xl shadow-lg transition-transform active:scale-95">
              <DownloadCloud size={18} /> Descarga Masiva
            </Button>
            <div className="text-right border-l pl-4 border-slate-200">
              <p suppressHydrationWarning className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
              <p className="text-[11px] font-bold text-black mt-1 uppercase">{formattedDate}</p>
            </div>
          </div>
        </header>

        {/* CARD DE FILTROS */}
        <div className="flex justify-center">
          <div className="bg-white rounded-2xl p-4 shadow-xl border border-slate-100 flex items-center gap-8 px-10">
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Buscar Empleado:</p>
              <Select onValueChange={setFiltroEmpleado} value={filtroEmpleado}>
                <SelectTrigger className="w-[250px] border-none font-bold text-xs text-slate-700 h-8 p-0 focus:ring-0 uppercase">
                  <SelectValue placeholder="Seleccionar" />
                </SelectTrigger>
                <SelectContent>
                  {listaNombres.map(nombre => (
                    <SelectItem key={nombre} value={nombre} className="font-bold uppercase text-[11px]">
                      {nombre === "todos" ? "Toda la Planilla" : nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* TABLA PRINCIPAL */}
        <div className="rounded-2xl overflow-hidden shadow-2xl border border-slate-200 bg-white">
          <Table>
            <TableHeader className="bg-[#0052a1]">
              <TableRow className="border-none">
                <TableHead className="text-white font-[1000] text-[10px] uppercase p-5">Empleado en Planilla</TableHead>
                <TableHead className="text-white font-[1000] text-[10px] uppercase text-center">Monto de Pago</TableHead>
                <TableHead className="text-white font-[1000] text-[10px] uppercase text-center">Estado</TableHead>
                <TableHead className="text-white font-[1000] text-[10px] uppercase text-center">Acciones</TableHead>
                <TableHead className="text-white font-[1000] text-[10px] uppercase text-right pr-10">Documento</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {datosFiltrados.map((item) => (
                <TableRow key={item.id} className="border-slate-100 hover:bg-slate-50 transition-colors">
                  <TableCell className="p-5">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-[#004a99]">
                        <User size={14} />
                      </div>
                      <div>
                        <p className="font-[1000] text-[11px] text-slate-700 uppercase">{item.empleado}</p>
                        <p className="text-[10px] text-slate-400 font-bold">RUC: {item.ruc}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center font-black text-slate-700 text-[11px]">S/ {item.monto.toFixed(2)}</TableCell>
                  <TableCell>{getEstadoBadge(item.estado)}</TableCell>
                  <TableCell>
                    <div className="flex justify-center gap-1">
                      <Button 
                        onClick={() => item.fileUrl && window.open(item.fileUrl, '_blank')} 
                        variant="ghost" size="icon" 
                        className={`h-8 w-8 rounded-full ${item.fileUrl ? "text-cyan-600 hover:bg-cyan-50" : "text-slate-300"}`}
                      >
                        <Eye size={16} />
                      </Button>
                      <Button 
                        onClick={() => descargarIndividual(item)} 
                        variant="ghost" size="icon" 
                        className={`h-8 w-8 rounded-full ${item.fileUrl ? "text-green-600 hover:bg-green-50" : "text-slate-300"}`}
                      >
                        <Download size={16} />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-orange-500 hover:bg-orange-50 rounded-full"><Edit size={16} /></Button>
                      <Button onClick={() => setData(data.filter(f => f.id !== item.id))} variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-50 rounded-full"><Trash2 size={16} /></Button>
                    </div>
                  </TableCell>
                  
                  <TableCell className="pr-6 text-right">
                    <Button
                      onClick={() => iniciarSubida(item.id)}
                      className={`rounded-full h-8 w-[130px] text-[9px] font-[1000] uppercase shadow-md transition-all ${
                        item.fileUrl ? "bg-slate-800 text-white" : "bg-[#5b8def] hover:bg-[#4a7ad8]"
                      }`}
                    >
                      <Upload className="mr-1.5 h-3 w-3" /> {item.fileUrl ? "Reemplazar" : "Subir Factura"}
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