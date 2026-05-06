"use client"

import React, { useState, useEffect, useRef } from "react"
import { 
  Search, MoreVertical, Phone, Video, Smile, Paperclip, Send, Mic, 
  Bell, Settings, ChevronDown, FileText, X, Trash2, Edit3, Undo2 
} from "lucide-react"
import { mockEmpleados as dataContactos } from "../data/mock"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export function SupervisorChat() {
  const [mensaje, setMensaje] = useState("")
  const [chatActivo, setChatActivo] = useState(dataContactos[0])
  const [historialMensajes, setHistorialMensajes] = useState<any[]>([])
  const [grabando, setGrabando] = useState(false)
  const [busqueda, setBusqueda] = useState("")
  const [editandoId, setEditandoId] = useState<number | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const datosGuardados = localStorage.getItem(`chat_storage_${chatActivo.id}`)
    if (datosGuardados) {
      setHistorialMensajes(JSON.parse(datosGuardados))
    } else {
      setHistorialMensajes([{ id: 1, texto: `Hola Supervisor, soy ${chatActivo.nombre}.`, remitente: "majo", hora: "8:00 AM" }])
    }
    setEditandoId(null); setMensaje("");
  }, [chatActivo])

  useEffect(() => {
    localStorage.setItem(`chat_storage_${chatActivo.id}`, JSON.stringify(historialMensajes))
    if (scrollRef.current) {
      const viewport = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (viewport) viewport.scrollTop = viewport.scrollHeight;
    }
  }, [historialMensajes])

  const handleEnviar = (e: React.FormEvent) => {
    e.preventDefault()
    if (!mensaje.trim()) return
    if (editandoId) {
      setHistorialMensajes(prev => prev.map(m => m.id === editandoId ? { ...m, texto: mensaje, editado: true } : m))
      setEditandoId(null)
    } else {
      const nuevoMsg = { id: Date.now(), texto: mensaje, remitente: "usuario", hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      setHistorialMensajes(prev => [...prev, nuevoMsg])
    }
    setMensaje("")
  }

  return (
    <div className="inset-0 flex bg-white overflow-hidden w-full h-full font-inter">
      {/* SIDEBAR */}
      <div className="flex w-80 flex-col border-r bg-white shrink-0 h-full">
        <div className="p-6 border-b shrink-0">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-[1000] text-slate-900 tracking-tighter uppercase leading-none">Equipo</h2>
            <div className="bg-blue-50 text-[#6c74eb] px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest">Sup Mode</div>
          </div>
          <div className="relative">
            <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
            <Input placeholder="Buscar empleado..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className="pl-11 bg-slate-100/80 border-none h-11 rounded-xl font-bold" />
          </div>
        </div>
        <ScrollArea className="flex-1">
          {dataContactos.filter(s => s.nombre.toLowerCase().includes(busqueda.toLowerCase())).map((cont) => (
            <div key={cont.id} onClick={() => setChatActivo(cont)} className={`flex items-center gap-4 p-5 cursor-pointer border-b border-slate-50 transition-all ${chatActivo.id === cont.id ? 'bg-slate-50 border-l-[6px] border-l-[#6c74eb]' : 'hover:bg-slate-50/30'}`}>
              <Avatar className="h-14 w-14 border-2 border-white shadow-sm shrink-0">
                <AvatarImage src={cont.avatar} className="object-cover" />
                <AvatarFallback className="font-black bg-[#6c74eb] text-white">{cont.nombre.substring(0,2)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 overflow-hidden">
                <p className="font-black text-[11px] text-slate-900 uppercase truncate">{cont.nombre}</p>
                <p className="text-[10px] text-slate-400 truncate font-bold uppercase">{cont.cargo}</p>
              </div>
            </div>
          ))}
        </ScrollArea>
      </div>

      {/* ÁREA CHAT */}
      <div className="flex flex-1 flex-col bg-[#fdfdfe] h-full overflow-hidden">
        <div className="flex items-center justify-between px-8 py-5 border-b bg-white shrink-0 shadow-sm z-10">
          <div className="flex items-center gap-4">
            <Avatar className="h-12 w-12 border-2 border-slate-50 shadow-md">
              <AvatarImage src={chatActivo.avatar} />
              <AvatarFallback>{chatActivo.nombre[0]}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-[1000] text-slate-900 text-lg uppercase tracking-tight leading-tight">{chatActivo.nombre}</p>
              <div className="flex items-center gap-1.5 text-[10px] font-black text-green-500 uppercase">En línea</div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-[#6c74eb]"><Phone size={20}/></Button>
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-[#6c74eb]"><Video size={20}/></Button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden relative">
          <ScrollArea className="h-full px-8" ref={scrollRef}>
            <div className="max-w-4xl mx-auto py-8 space-y-6">
              {historialMensajes.map((msg) => (
                <div key={msg.id} className={`flex ${msg.remitente === "usuario" ? "justify-end" : "justify-start"}`}>
                  <div className={`group relative p-4 rounded-[22px] max-w-md shadow-sm ${msg.remitente === "usuario" ? "bg-[#6c74eb] text-white rounded-br-none" : "bg-white border border-slate-200 text-slate-700 rounded-bl-none"}`}>
                    {msg.remitente === "usuario" && !msg.anulado && (
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-6 w-6 text-white/50 p-0"><ChevronDown size={14} /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="font-bold text-[10px] uppercase">
                            <DropdownMenuItem onClick={() => { setEditandoId(msg.id); setMensaje(msg.texto); }}><Edit3 size={12} className="mr-2"/> Editar</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setHistorialMensajes(prev => prev.map(m => m.id === msg.id ? {...m, texto: "🚫 Mensaje anulado", anulado: true} : m))} className="text-orange-500"><Undo2 size={12} className="mr-2"/> Anular</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    )}
                    <p className={`text-[13px] font-bold ${msg.anulado ? 'italic opacity-60' : ''}`}>{msg.texto}</p>
                    <div className="flex items-center justify-end gap-1 mt-1">
                      {msg.editado && <span className="text-[7px] font-black uppercase opacity-40 italic">Editado</span>}
                      <p className="text-[9px] font-black uppercase opacity-50">{msg.hora}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* INPUT */}
        <div className="p-6 bg-white border-t border-slate-100 shrink-0">
          {editandoId && (
            <div className="max-w-4xl mx-auto mb-1 flex items-center justify-between bg-slate-100 px-4 py-2 rounded-t-xl border-x border-t border-slate-200">
              <span className="text-[10px] font-black text-[#6c74eb] uppercase">Editando mensaje...</span>
              <button onClick={() => setEditandoId(null)} className="text-slate-400"><X size={14}/></button>
            </div>
          )}
          <form onSubmit={handleEnviar} className="flex items-center gap-3 bg-slate-50 p-2.5 max-w-4xl mx-auto border border-slate-200 rounded-[20px] shadow-inner">
            <Button type="button" variant="ghost" size="icon" className="text-slate-400"><Smile /></Button>
            <Input value={mensaje} onChange={(e) => setMensaje(e.target.value)} placeholder="Escribe un mensaje..." className="border-none bg-transparent focus-visible:ring-0 shadow-none font-bold text-slate-600 h-10 flex-1" />
            <div className="flex items-center gap-1">
              <Button type="button" variant="ghost" size="icon" className={grabando ? "text-red-500 animate-pulse" : "text-slate-400"} onClick={() => setGrabando(!grabando)}><Mic size={20} /></Button>
              <Button type="submit" className="bg-[#00a3e0] hover:bg-[#0089bd] rounded-xl px-6 h-10 font-black uppercase text-[10px] shadow-md">Enviar <Send className="ml-2 h-4 w-4" /></Button>
            </div>
          </form>
        </div>
      </div>

      {/* INFO DERECHA */}
      <div className="hidden xl:flex w-[320px] flex-col border-l bg-white p-8 shrink-0 h-full">
        <div className="flex flex-col items-center mb-8 text-center mt-10">
          <Avatar className="h-28 w-28 border-[5px] border-slate-50 shadow-2xl mb-4">
            <AvatarImage src={chatActivo.avatar} />
            <AvatarFallback>{chatActivo.nombre[0]}</AvatarFallback>
          </Avatar>
          <h3 className="font-[1000] text-slate-900 uppercase text-xl leading-none mb-1">{chatActivo.nombre}</h3>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{chatActivo.cargo}</span>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <FileText className="h-4 w-4 text-slate-400" />
            <span className="text-[11px] font-black text-slate-700 truncate">{chatActivo.id}@majo.com</span>
          </div>
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1 pt-4">Notas de Supervisión:</p>
          <textarea className="w-full h-32 bg-slate-50 rounded-2xl p-4 text-[11px] font-bold text-slate-600 border-none resize-none shadow-inner" placeholder="Escribe algo sobre este empleado..." />
        </div>
      </div>
    </div>
  )
}