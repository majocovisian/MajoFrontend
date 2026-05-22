"use client"

import React, { useState, useEffect, useRef } from "react"
import { 
  FileText, UploadCloud, Clock, 
  Download, Eye, Trash2, Search, File, UserCircle
} from "lucide-react"

import { todosLosDocumentos } from "@/data/mock"
import { supervisores } from "@/data/chatMock"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"

export default function DocumentosSupervisores() {
  const [listaDocumentos, setListaDocumentos] = useState(todosLosDocumentos)
  const [docsFiltrados, setDocsFiltrados] = useState(todosLosDocumentos)
  
  const [mes, setMes] = useState("todos")
  const [supervisorId, setSupervisorId] = useState("todos")
  const [hora, setHora] = useState("")

  // Estados Formulario
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [open, setOpen] = useState(false)
  const [selectedSupervisor, setSelectedSupervisor] = useState("")
  const [selectedArea, setSelectedArea] = useState("")
  const [selectedMes, setSelectedMes] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [currentTime, setCurrentTime] = React.useState(new Date())

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(clock)
  }, [])

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true })
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })

  useEffect(() => {
    aplicarFiltros()
  }, [listaDocumentos, mes, supervisorId])

  const aplicarFiltros = () => {
    const filtrados = listaDocumentos.filter(doc => {
      const coincideMes = mes === "todos" || doc.mes === mes
      const coincideSup = supervisorId === "todos" || doc.supervisorId === supervisorId
      return coincideMes && coincideSup
    })
    setDocsFiltrados(filtrados)
  }

  // --- LÓGICA DE ACCIONES REALES ---

  const handleUpload = () => {
    if (!file || !selectedSupervisor || !selectedArea || !selectedMes) {
      alert("Por favor completa todos los campos")
      return
    }
    setIsUploading(true)
    
    setTimeout(() => {
      const supData = supervisores.find((s: any) => s.id === selectedSupervisor)
      
      // Creamos una URL temporal para el archivo real
      const fileUrl = URL.createObjectURL(file)

      const nuevoDoc = {
        id: Math.random().toString(36).substr(2, 9),
        nombre: file.name,
        supervisorId: selectedSupervisor,
        supervisor: supData?.nombre || "Supervisor",
        area: selectedArea.toUpperCase(),
        fecha: new Date().toLocaleDateString(),
        descripcion: "Archivo cargado por administración",
        mes: selectedMes,
        foto: supData?.avatar || "",
        subidoPor: "Keneth David",
        url: fileUrl // Guardamos la referencia real
      }

      setListaDocumentos([nuevoDoc, ...listaDocumentos])
      setIsUploading(false)
      setFile(null)
      setOpen(false)
    }, 1500)
  }

  const handleView = (doc: any) => {
    if (doc.url) {
      window.open(doc.url, '_blank') // Abre el PDF real en una nueva pestaña
    } else {
      alert("Este es un documento de prueba (mock) y no tiene un archivo físico asociado.")
    }
  }

  const handleDownload = (doc: any) => {
    if (doc.url) {
      const link = document.createElement('a')
      link.href = doc.url
      link.download = doc.nombre
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } else {
      alert("No se puede descargar un documento de prueba.")
    }
  }

  const handleDelete = (id: string) => {
    if (confirm("¿Estás seguro de que deseas eliminar este documento?")) {
      setListaDocumentos(listaDocumentos.filter(doc => doc.id !== id))
    }
  }

  return (
    <div className="relative h-auto w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">
      
      <div className="relative z-10 space-y-8 flex flex-col w-full pb-10">

        {/* ── HEADER ── */}
        <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
              Gestión de Documentos
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              Panel administrativo de archivos — <span className="font-black text-[#0061bd]">Keneth David</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
            <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
          </div>
        </header>

        {/* BOTÓN SUBIR */}
        <div className="w-full flex justify-end">

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#5d8df1] hover:bg-[#4a7ad8] text-white gap-2 px-8 py-7 rounded-xl font-bold shadow-xl transition-all hover:scale-105 active:scale-95">
                <UploadCloud className="h-6 w-6" /> Subir Nuevo Archivo
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[450px] rounded-3xl border-none shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black text-[#00a3e0] uppercase tracking-tighter">Cargar Nuevo Documento</DialogTitle>
                <DialogDescription className="font-bold text-slate-400 italic">Asigna el archivo al supervisor correspondiente.</DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 py-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Subido por (Admin):</label>
                  <Input disabled value="Keneth David" className="bg-slate-50 border-slate-200 font-bold h-11" />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Supervisor Destino:</label>
                  <Select onValueChange={setSelectedSupervisor}>
                    <SelectTrigger className="h-11 border-slate-200 font-bold">
                      <SelectValue placeholder="Seleccionar supervisor" />
                    </SelectTrigger>
                    <SelectContent>
                      {supervisores.map((sup: any) => (
                        <SelectItem key={sup.id} value={sup.id} className="font-bold">{sup.nombre}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Área:</label>
                    <Select onValueChange={setSelectedArea}>
                      <SelectTrigger className="h-11 border-slate-200 font-bold">
                        <SelectValue placeholder="Área" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sistemas" className="font-bold uppercase text-[10px]">Sistemas</SelectItem>
                        <SelectItem value="rrhh" className="font-bold uppercase text-[10px]">RRHH</SelectItem>
                        <SelectItem value="ventas" className="font-bold uppercase text-[10px]">Ventas</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Mes Periodo:</label>
                    <Select onValueChange={setSelectedMes}>
                      <SelectTrigger className="h-11 border-slate-200 font-bold">
                        <SelectValue placeholder="Mes" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="abril_2026" className="font-bold">Abril 2026</SelectItem>
                        <SelectItem value="marzo_2026" className="font-bold">Marzo 2026</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Archivo PDF:</label>
                  <input type="file" ref={fileInputRef} onChange={(e) => {
                    if(e.target.files?.[0]) setFile(e.target.files[0])
                  }} className="hidden" accept=".pdf" />
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${file ? 'border-[#00a3e0] bg-blue-50' : 'border-slate-200 bg-slate-50 hover:border-[#00a3e0]'}`}
                  >
                    {file ? (
                      <div className="flex flex-col items-center gap-1">
                        <File className="h-8 w-8 text-[#00a3e0]" />
                        <p className="text-xs font-black text-slate-700 truncate w-full px-4">{file.name}</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1">
                        <UploadCloud className="h-8 w-8 text-slate-300" />
                        <p className="text-xs font-bold text-slate-500">Haz clic para cargar PDF</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button onClick={handleUpload} disabled={isUploading} className="w-full bg-[#00a3e0] hover:bg-[#0089bd] font-black h-12 rounded-xl shadow-lg uppercase tracking-tight transition-all active:scale-95">
                  {isUploading ? "Procesando archivo..." : "Cargar Documento a la Tabla"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* PANEL DE FILTROS */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-6 w-full border border-slate-200">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-6 items-end">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Supervisor:</label>
              <Select onValueChange={setSupervisorId} defaultValue="todos">
                <SelectTrigger className="w-full bg-white border-slate-200 h-12 rounded-xl font-bold"><SelectValue placeholder="Todos" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos los supervisores</SelectItem>
                  {supervisores.map((sup: any) => (<SelectItem key={sup.id} value={sup.id}>{sup.nombre}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Periodo:</label>
              <Select onValueChange={setMes} defaultValue="todos">
                <SelectTrigger className="w-full bg-white border-slate-200 h-12 rounded-xl font-bold"><SelectValue placeholder="Cualquier mes" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Cualquier mes</SelectItem>
                  <SelectItem value="abril_2026">Abril 2026</SelectItem>
                  <SelectItem value="marzo_2026">Marzo 2026</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={aplicarFiltros} className="h-12 bg-slate-900 hover:bg-slate-800 text-white px-10 rounded-xl font-bold transition-all shadow-md">
              <Search className="h-4 w-4 mr-2" /> Buscar Registros
            </Button>
          </div>
        </div>

        {/* TABLA PRINCIPAL */}
        <div className="w-full mt-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-8">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow className="hover:bg-transparent border-b border-slate-200">
                  <TableHead className="font-[900] text-slate-900 py-4 px-8 uppercase text-[11px] tracking-widest">Archivo</TableHead>
                  <TableHead className="font-[900] text-slate-900 uppercase text-[11px] tracking-widest">Supervisor</TableHead>
                  <TableHead className="font-[900] text-slate-900 text-center uppercase text-[11px] tracking-widest">Subido por</TableHead>
                  <TableHead className="font-[900] text-slate-900 uppercase text-[11px] tracking-widest">Área</TableHead>
                  <TableHead className="font-[900] text-slate-900 uppercase text-[11px] tracking-widest">Subida</TableHead>
                  <TableHead className="text-right font-[900] text-slate-900 pr-10 uppercase text-[11px] tracking-widest">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {docsFiltrados.length > 0 ? (
                  docsFiltrados.map((doc: any) => (
                    <TableRow key={doc.id} className="group hover:bg-blue-50/20 transition-all border-b border-slate-100">
                      <TableCell className="py-4 px-8">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 bg-blue-50 rounded-xl text-blue-500 group-hover:scale-110 transition-transform">
                            <FileText className="h-5 w-5" />
                          </div>
                          <span className="font-bold text-slate-800 tracking-tight">{doc.nombre}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9 border-2 border-white shadow-sm">
                            <AvatarImage src={doc.foto} />
                            <AvatarFallback className="bg-[#00a3e0] text-white font-bold text-[10px]">{doc.supervisor.substring(0,2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <span className="text-[11px] font-bold text-slate-600 leading-tight uppercase w-32">{doc.supervisor}</span>
                        </div>
                      </TableCell>
                      
                      <TableCell className="text-center">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-100 shadow-sm">
                          <UserCircle className={`h-3.5 w-3.5 ${doc.subidoPor === 'Keneth David' ? 'text-blue-500' : 'text-slate-400'}`} />
                          <span className={`text-[9px] font-black uppercase tracking-tighter ${doc.subidoPor === 'Keneth David' ? 'text-[#00a3e0]' : 'text-slate-500'}`}>
                            {doc.subidoPor || "Supervisor"}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell><span className="px-3 py-1 rounded-full bg-slate-900 text-[9px] font-black uppercase text-white tracking-widest">{doc.area}</span></TableCell>
                      <TableCell className="text-slate-400 font-bold text-[10px]"><div className="flex items-center gap-2 tracking-tighter"><Clock className="h-3 w-3" /> {doc.fecha}</div></TableCell>
                      
                      {/* ACCIONES REALES */}
                      <TableCell className="text-right pr-10">
                        <div className="flex justify-end gap-2.5">
                          <Button 
                            variant="outline" size="icon" 
                            onClick={() => handleView(doc)}
                            className="h-10 w-10 text-blue-500 border-blue-100 hover:bg-blue-500 hover:text-white rounded-xl transition-all shadow-sm"
                            title="Ver PDF"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" size="icon" 
                            onClick={() => handleDownload(doc)}
                            className="h-10 w-10 text-green-600 border-green-100 hover:bg-green-600 hover:text-white rounded-xl transition-all shadow-sm"
                            title="Descargar"
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" size="icon" 
                            onClick={() => handleDelete(doc.id)}
                            className="h-10 w-10 text-red-500 border-red-100 hover:bg-red-500 hover:text-white rounded-xl transition-all shadow-sm"
                            title="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={6} className="h-40 text-center font-black text-slate-300 uppercase tracking-[0.2em] text-xs">No hay registros disponibles</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  )
}