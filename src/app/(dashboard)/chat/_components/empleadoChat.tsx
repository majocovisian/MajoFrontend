"use client"

import React, { useState, useEffect, useRef } from "react"
import { 
  Search, Phone, Video, Smile, Send, Mic, 
  ChevronDown, X, Undo2, Edit3, Settings, Bell, 
  Mail, CheckCircle2, MoreHorizontal
} from "lucide-react"
import { mockSupervisores as dataContactos } from "../data/mock"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Textarea } from "@/components/ui/textarea"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export function EmpleadoChat() {
  const [mensaje, setMensaje] = useState("")
  const [chatActivo, setChatActivo] = useState(dataContactos[0])
  const [historialMensajes, setHistorialMensajes] = useState<any[]>([])
  const [editandoId, setEditandoId] = useState<number | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Persistencia y Carga
  useEffect(() => {
    const datosGuardados = localStorage.getItem(`chat_storage_${chatActivo.id}`)
    if (datosGuardados) {
      setHistorialMensajes(JSON.parse(datosGuardados))
    } else {
      setHistorialMensajes([{ id: 1, texto: `Hola, soy tu supervisor ${chatActivo.nombre}.`, remitente: "majo", hora: "9:00 AM" }])
    }
  }, [chatActivo])

  const handleEnviar = (e: React.FormEvent) => {
    e.preventDefault()
    if (!mensaje.trim()) return
    const nuevoMsg = { id: Date.now(), texto: mensaje, remitente: "usuario", hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    setHistorialMensajes(prev => [...prev, nuevoMsg])
    setMensaje("")
  }

  return (
    <div className="flex bg-white w-full h-full font-inter overflow-hidden">
      
      {/* 1. SIDEBAR IZQUIERDO (CANALES) */}
      <div className="w-80 border-r flex flex-col shrink-0">
        <div className="p-6 border-b">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-[1000] text-slate-900 tracking-tighter uppercase">Canales</h2>
            <Button variant="ghost" size="icon" className="rounded-full bg-slate-50 text-slate-400"><Settings size={18}/></Button>
          </div>
          <div className="relative">
            <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
            <Input placeholder="Buscar..." className="pl-11 bg-slate-100/80 border-none h-11 rounded-xl font-bold" />
          </div>
        </div>
        <ScrollArea className="flex-1">
          {dataContactos.map((cont) => (
            <div key={cont.id} onClick={() => setChatActivo(cont)} className={`flex items-center gap-4 p-5 cursor-pointer border-b border-slate-50 ${chatActivo.id === cont.id ? 'bg-slate-50 border-l-[6px] border-l-[#6c74eb]' : ''}`}>
              <Avatar className="h-12 w-12 shrink-0 shadow-sm"><AvatarImage src={cont.avatar} /><AvatarFallback>{cont.nombre[0]}</AvatarFallback></Avatar>
              <div className="overflow-hidden">
                <p className="font-black text-[11px] text-slate-900 uppercase truncate">{cont.nombre}</p>
                <p className="text-[10px] text-[#6c74eb] font-bold uppercase truncate">{cont.cargo}</p>
              </div>
            </div>
          ))}
        </ScrollArea>
      </div>

      {/* 2. CENTRO (CHAT) */}
      <div className="flex-1 flex flex-col bg-[#fdfdfe] border-r">
        <div className="px-8 py-5 border-b bg-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
            <Avatar className="h-10 w-10"><AvatarImage src={chatActivo.avatar} /></Avatar>
            <p className="font-[1000] text-slate-900 uppercase tracking-tight">{chatActivo.nombre}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-[#6c74eb]"><Phone size={20}/></Button>
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-[#6c74eb]"><Video size={20}/></Button>
          </div>
        </div>
        
        <ScrollArea className="flex-1 px-8" ref={scrollRef}>
          <div className="max-w-3xl mx-auto py-8 space-y-6">
            {historialMensajes.map((msg) => (
              <div key={msg.id} className={`flex ${msg.remitente === "usuario" ? "justify-end" : "justify-start"}`}>
                <div className={`p-4 rounded-[22px] max-w-sm shadow-sm font-bold text-[13px] ${msg.remitente === "usuario" ? "bg-[#6c74eb] text-white rounded-br-none" : "bg-white border text-slate-700 rounded-bl-none"}`}>
                  {msg.texto}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        <div className="p-6 bg-white border-t">
          <form onSubmit={handleEnviar} className="flex items-center gap-3 bg-slate-50 p-2 rounded-[20px] border max-w-3xl mx-auto shadow-inner">
            <Input value={mensaje} onChange={(e) => setMensaje(e.target.value)} placeholder="Escribe aquí..." className="border-none bg-transparent focus-visible:ring-0 font-bold flex-1" />
            <Button type="submit" className="bg-[#6c74eb] rounded-xl font-black uppercase text-[10px]">Enviar</Button>
          </form>
        </div>
      </div>

      {/* 3. PANEL DERECHO (DETALLES DEL CLIENTE / SUPERVISOR) */}
      <div className="w-80 flex flex-col bg-white shrink-0 overflow-y-auto">
        {/* Cabecera del Panel */}
        <div className="p-6 flex justify-between items-center shrink-0">
          <Button variant="outline" size="icon" className="rounded-full border-blue-400 text-blue-500 w-12 h-12 border-2">
            <Bell size={20} />
          </Button>
          <span className="text-[11px] font-[1000] text-slate-900 uppercase tracking-tighter">Detalles del Cliente</span>
          <Button variant="ghost" size="icon" className="rounded-full bg-slate-50 text-slate-400 w-10 h-10">
            <Settings size={18} />
          </Button>
        </div>

        {/* Info Principal */}
        <div className="flex flex-col items-center px-6 pt-4 pb-8">
          <div className="relative mb-6">
             <Avatar className="h-32 w-32 border-4 border-white shadow-2xl">
               <AvatarImage src={chatActivo.avatar} className="object-cover" />
               <AvatarFallback className="text-2xl font-black">{chatActivo.nombre[0]}</AvatarFallback>
             </Avatar>
          </div>
          <h3 className="text-center font-[1000] text-slate-900 text-lg uppercase leading-tight tracking-tighter px-4 mb-2">
            {chatActivo.nombre}
          </h3>
          <div className="flex items-center gap-1.5 text-green-500 font-black text-[10px] uppercase tracking-widest">
            Activo <CheckCircle2 size={12} strokeWidth={3} />
          </div>
        </div>

        {/* Datos de Contacto */}
        <div className="px-6 space-y-3">
          <div className="flex items-center gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100 transition-hover hover:bg-slate-50">
            <div className="text-slate-400"><Phone size={18} /></div>
            <span className="text-xs font-[1000] text-slate-700">+51 987654321</span>
          </div>
          <div className="flex items-center gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100 transition-hover hover:bg-slate-50">
            <div className="text-slate-400"><Mail size={18} /></div>
            <span className="text-xs font-[1000] text-slate-700">luis@majo.com</span>
          </div>
        </div>

        {/* Sección de Notas */}
        <div className="p-6 mt-4">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Notas Internas:</h4>
          <div className="bg-slate-50/50 rounded-[25px] p-6 border border-slate-100 min-h-[180px] shadow-inner">
             <Textarea 
               placeholder="Escribe una nota..." 
               className="bg-transparent border-none focus-visible:ring-0 resize-none text-[13px] font-bold text-slate-500 placeholder:text-slate-300 p-0"
             />
          </div>
        </div>
      </div>
    </div>
  )
}