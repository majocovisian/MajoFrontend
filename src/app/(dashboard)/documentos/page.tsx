"use client"

import React, { useState, useEffect, useRef } from "react"
import { 
  FileText, UploadCloud, Clock, 
  Download, Eye, Trash2, Search, File, UserCircle
} from "lucide-react"

import { todosLosDocumentos, supervisores } from "@/data/mock"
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

  useEffect(() => {
    const actualizarHora = () => {
      const now = new Date()
      setHora(now.toLocaleTimeString('en-US', {
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
      }))
    }
    actualizarHora()
    const interval = setInterval(actualizarHora, 1000)
    return () => clearInterval(interval)
  }, [])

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
      const supData = supervisores.find(s => s.id === selectedSupervisor)
      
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
        foto: supData?.foto || "",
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
    <div className="relative min-h-screen bg-transparent">
      <div className="flex flex-col items-center gap-6 pt-2 pb-20">
        
        {/* HEADER */}
        <div className="w-full flex flex-col gap-2">
          <div className="w-full px-8 pt-2 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <FileText className="h-10 w-10 text-slate-900"/>
              <div className="flex flex-col">
                <h1 className="text-4xl font-[900] text-[#00a3e0] tracking-tighter leading-none mb-1 uppercase">Documentos</h1>
                <p className="text-sm font-bold text-slate-900">Bienvenido, Keneth David</p>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-4xl font-[900] font-mono tracking-tighter text-[#00a3e0] leading-none mb-1">{hora}</span>
              <span className="text-xs font-bold text-slate-900 uppercase tracking-widest">22 de abril del 2026</span>
            </div>
          </div>
          <div className="px-8 w-full border-b-[2px] border-slate-900/10 mt-2" />
        </div>

        {/* TITULO Y BOTÓN SUBIR */}
        <div className="w-full max-w-7xl px-8 flex justify-between items-end mt-4">
          <div>
            <h1 className="text-5xl font-black text-[#00a3e0] tracking-tight mb-2">Gestión de Documentos</h1>
            <p className="text-slate-700 text-lg font-semibold italic">Panel administrativo de control de archivos</p>
          </div>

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
                      {supervisores.map(sup => (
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
        <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-6 w-full max-w-7xl mx-8 border border-slate-200">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-6 items-end">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Supervisor:</label>
              <Select onValueChange={setSupervisorId} defaultValue="todos">
                <SelectTrigger className="w-full bg-white border-slate-200 h-12 rounded-xl font-bold"><SelectValue placeholder="Todos" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos los supervisores</SelectItem>
                  {supervisores.map(sup => (<SelectItem key={sup.id} value={sup.id}>{sup.nombre}</SelectItem>))}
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
        <div className="w-full max-w-7xl px-8 mt-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow className="hover:bg-transparent border-b border-slate-200">
                  <TableHead className="font-[900] text-slate-900 py-6 uppercase text-[11px] tracking-widest">Archivo</TableHead>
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
                      <TableCell className="py-5">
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