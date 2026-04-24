"use client"

import React, { useState, useEffect, useRef } from "react"
import { 
  Search, MoreVertical, Phone, Video, 
  Smile, Paperclip, Send, Mic, Bell, Settings, 
  ChevronDown, FileText, X, Trash2, Edit3, Undo2
} from "lucide-react"

import { supervisores } from "@/data/mock"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function ChatPage() {
  const [mensaje, setMensaje] = useState("")
  const [chatActivo, setChatActivo] = useState(supervisores[0])
  const [historialMensajes, setHistorialMensajes] = useState<any[]>([])
  const [grabando, setGrabando] = useState(false)
  const [busqueda, setBusqueda] = useState("")
  
  // NUEVOS ESTADOS PARA EDITAR
  const [editandoId, setEditandoId] = useState<number | null>(null)

  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const datosGuardados = localStorage.getItem(`chat_storage_${chatActivo.id}`)
    if (datosGuardados) {
      setHistorialMensajes(JSON.parse(datosGuardados))
    } else {
      setHistorialMensajes([{ id: 1, texto: `Hola, soy ${chatActivo.nombre}.`, remitente: "majo", hora: "8:00 AM" }])
    }
    cancelarEdicion()
  }, [chatActivo])

  useEffect(() => {
    localStorage.setItem(`chat_storage_${chatActivo.id}`, JSON.stringify(historialMensajes))
    if (scrollRef.current) {
      const viewport = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [historialMensajes])

  const handleEnviar = (e: React.FormEvent) => {
    e.preventDefault()
    if (!mensaje.trim()) return

    if (editandoId) {
      // LOGICA PARA ACTUALIZAR MENSAJE EDITADO
      setHistorialMensajes(prev => prev.map(m => 
        m.id === editandoId ? { ...m, texto: mensaje, editado: true } : m
      ))
      cancelarEdicion()
    } else {
      // LOGICA PARA ENVIAR NUEVO
      const nuevoMsg = {
        id: Date.now(),
        texto: mensaje,
        remitente: "usuario",
        hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
      setHistorialMensajes(prev => [...prev, nuevoMsg])
    }
    setMensaje("")
  }

  const iniciarEdicion = (msg: any) => {
    setEditandoId(msg.id)
    setMensaje(msg.texto)
  }

  const cancelarEdicion = () => {
    setEditandoId(null)
    setMensaje("")
  }

  return (
    <div className="absolute inset-0 flex bg-white overflow-hidden w-full h-screen font-inter">
      
      {/* 1. SIDEBAR IZQUIERDA */}
      <div className="flex w-80 flex-col border-r bg-white shrink-0 h-full">
        <div className="p-6 border-b shrink-0">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-[1000] text-slate-900 tracking-tighter uppercase leading-none">Chats</h2>
            <ChevronDown className="h-5 w-5 text-slate-400" />
          </div>
          <div className="relative">
            <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Buscar supervisor..." 
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="pl-11 bg-slate-100/80 border-none h-11 rounded-xl font-bold" 
            />
          </div>
        </div>
        <ScrollArea className="flex-1">
          {supervisores.filter(s => s.nombre.toLowerCase().includes(busqueda.toLowerCase())).map((sup) => (
            <div key={sup.id} onClick={() => setChatActivo(sup)} className={`flex items-center gap-4 p-5 cursor-pointer border-b border-slate-50 transition-all ${chatActivo.id === sup.id ? 'bg-slate-50 border-l-[6px] border-l-[#6c74eb]' : 'hover:bg-slate-50/30'}`}>
              <Avatar className="h-14 w-14 border-2 border-white shadow-sm shrink-0">
                <AvatarImage src={sup.avatar} className="object-cover" />
                <AvatarFallback className="font-black bg-[#6c74eb] text-white">{sup.nombre.substring(0,2)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 overflow-hidden">
                <p className="font-black text-[11px] text-slate-900 uppercase truncate">{sup.nombre}</p>
                <p className="text-[11px] text-slate-500 truncate font-semibold italic">Ver mensajes...</p>
              </div>
            </div>
          ))}
        </ScrollArea>
      </div>

      {/* 2. ÁREA CENTRAL */}
      <div className="flex flex-1 flex-col bg-[#fdfdfe] h-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b bg-white shrink-0 shadow-sm z-10">
          <div className="flex items-center gap-4">
            <Avatar className="h-12 w-12 border-2 border-slate-50 shadow-md">
              <AvatarImage src={chatActivo.avatar} />
              <AvatarFallback>{chatActivo.nombre[0]}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-[1000] text-slate-900 text-lg uppercase tracking-tight leading-tight">{chatActivo.nombre}</p>
              <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase">
                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" /> En línea
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-[#6c74eb]"><Phone className="h-5 w-5"/></Button>
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-[#6c74eb]"><Video className="h-5 w-5"/></Button>
            <Button variant="ghost" size="icon" className="text-slate-400"><MoreVertical className="h-5 w-5"/></Button>
          </div>
        </div>

        {/* CONTENEDOR DE MENSAJES */}
        <div className="flex-1 overflow-hidden relative">
          <ScrollArea className="h-full px-8" ref={scrollRef}>
            <div className="max-w-4xl mx-auto py-8 space-y-6">
              {historialMensajes.map((msg) => (
                <div key={msg.id} className={`flex ${msg.remitente === "usuario" ? "justify-end" : "justify-start"}`}>
                  <div className={`group relative p-4 rounded-[22px] max-w-md shadow-sm transition-all ${
                    msg.remitente === "usuario" ? "bg-[#6c74eb] text-white rounded-br-none" : "bg-white border border-slate-200 text-slate-700 rounded-bl-none"
                  }`}>
                    
                    {/* BOTÓN OPCIONES */}
                    {msg.remitente === "usuario" && !msg.anulado && (
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-all">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-6 w-6 text-current/40 hover:text-current hover:bg-transparent p-0">
                              <ChevronDown size={16} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="font-bold text-[10px] uppercase rounded-xl">
                            <DropdownMenuItem className="gap-2" onClick={() => iniciarEdicion(msg)}><Edit3 size={12}/> Editar</DropdownMenuItem>
                            <DropdownMenuItem className="gap-2 text-orange-500" onClick={() => setHistorialMensajes(prev => prev.map(m => m.id === msg.id ? {...m, texto: "🚫 Mensaje anulado", anulado: true} : m))}><Undo2 size={12}/> Anular</DropdownMenuItem>
                            <DropdownMenuItem className="gap-2 text-red-500" onClick={() => setHistorialMensajes(prev => prev.filter(m => m.id !== msg.id))}><Trash2 size={12}/> Eliminar</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    )}

                    <p className={`text-[13px] font-bold ${msg.anulado ? 'italic opacity-60' : ''}`}>{msg.texto}</p>
                    <div className="flex items-center justify-end gap-1 mt-1">
                      {msg.editado && <span className="text-[7px] font-black uppercase opacity-40 italic">Editado</span>}
                      <p className="text-[9px] font-black uppercase opacity-50 text-right">{msg.hora}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* INPUT FIJO CON MODO EDICIÓN */}
        <div className="p-6 bg-white border-t border-slate-100 shrink-0">
          {editandoId && (
            <div className="max-w-4xl mx-auto mb-2 flex items-center justify-between bg-slate-100 px-4 py-2 rounded-t-xl border-x border-t border-slate-200">
               <div className="flex items-center gap-2 text-[#6c74eb]">
                  <Edit3 size={14}/>
                  <span className="text-[10px] font-black uppercase">Editando mensaje</span>
               </div>
               <button onClick={cancelarEdicion} className="text-slate-400 hover:text-red-500"><X size={14}/></button>
            </div>
          )}
          <form onSubmit={handleEnviar} className={`flex items-center gap-3 bg-slate-50 p-2.5 max-w-4xl mx-auto border border-slate-200 shadow-inner transition-all ${editandoId ? 'rounded-b-2xl rounded-t-none border-t-0' : 'rounded-[20px]'}`}>
            <Button type="button" variant="ghost" size="icon" className="text-slate-400 hover:text-orange-400"><Smile /></Button>
            <Input 
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              placeholder={editandoId ? "Modifica tu mensaje..." : "Escribe un mensaje..."} 
              className="border-none bg-transparent focus-visible:ring-0 shadow-none font-bold text-slate-600 h-10 flex-1" 
            />
            <div className="flex items-center gap-1">
              <Button type="button" variant="ghost" size="icon" className={grabando ? "text-red-500 animate-pulse" : "text-slate-400"} onClick={() => setGrabando(!grabando)}><Mic className="h-5 w-5" /></Button>
              <Button type="button" variant="ghost" size="icon" className="text-slate-400"><Paperclip className="h-5 w-5" /></Button>
              <Button type="submit" className={`${editandoId ? 'bg-green-500 hover:bg-green-600' : 'bg-[#00a3e0] hover:bg-[#0089bd]'} rounded-xl px-6 h-10 font-black uppercase text-[10px] ml-2 shadow-md transition-all active:scale-95`}>
                {editandoId ? "Guardar" : (mensaje.trim() ? "Enviar" : "Ok")} <Send className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* 3. INFO CLIENTE */}
      <div className="hidden xl:flex w-[320px] flex-col border-l bg-white p-8 shrink-0 h-full overflow-hidden">
        <div className="flex justify-between items-center mb-8 shrink-0">
          <Button variant="outline" size="icon" className="rounded-full h-9 w-9 text-slate-400 shadow-sm"><Bell className="h-4 w-4"/></Button>
          <span className="text-[10px] font-black text-slate-900 uppercase text-right leading-none">Detalles del<br/>Cliente</span>
          <Button variant="outline" size="icon" className="rounded-full h-9 w-9 text-slate-400 shadow-sm"><Settings className="h-4 w-4"/></Button>
        </div>
        <ScrollArea className="flex-1">
          <div className="flex flex-col items-center mb-8 text-center">
            <Avatar className="h-28 w-28 border-[5px] border-slate-50 shadow-2xl mb-4">
              <AvatarImage src={chatActivo.avatar} />
              <AvatarFallback>{chatActivo.nombre[0]}</AvatarFallback>
            </Avatar>
            <h3 className="font-[1000] text-slate-900 uppercase text-xl tracking-tight leading-none mb-1">{chatActivo.nombre}</h3>
            <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">Activo ✓</span>
          </div>
          <div className="space-y-3 mb-8">
            <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-sm">
              <Phone className="h-4 w-4 text-slate-400" />
              <span className="text-[11px] font-black text-slate-700">+ 51 987654321</span>
            </div>
            <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-sm">
              <FileText className="h-4 w-4 text-slate-400" />
              <span className="text-[11px] font-black text-slate-700 truncate lowercase">{chatActivo.id}@majo.com</span>
            </div>
          </div>
          <div className="flex flex-col">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Notas Internas:</p>
            <textarea className="w-full h-32 bg-slate-50 rounded-2xl p-4 text-[11px] font-bold text-slate-600 border-none resize-none shadow-inner" placeholder="Escribe una nota..."/>
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}