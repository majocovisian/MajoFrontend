"use client"
import * as React from "react"
import { useState } from "react"
import { 
  Bell, 
  Settings, 
  Sun,
  Moon
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar" // Importamos useSidebar

export function Navbar() {
  const [isLight, setIsLight] = useState(true);
  const { state } = useSidebar(); // Obtenemos el estado (expanded o collapsed)
  const isCollapsed = state === "collapsed";

  return (
    <nav 
      className={`fixed top-0 right-0 z-40 flex h-16 
        duration-300 ease-linear
        items-center justify-between bg-[#004a99] px-8 text-white shadow-lg font-inter w-full transition-none
        
        ${isCollapsed 
          ? "md:w-[calc(100%-var(--sidebar-width-icon))] md:transition-all" // Ancho cuando el sidebar es solo iconos
          : "md:w-[calc(100%-var(--sidebar-width))] md:trasition-all"      // Ancho cuando el sidebar está expandido
        }`}
    >
      {/* SECCIÓN IZQUIERDA: Control del Sidebar */}
      <div className="flex items-center gap-4">
        <SidebarTrigger className="-ml-1 text-white hover:bg-white/10 transition-colors rounded-md" />
      </div>

      {/* SECCIÓN DERECHA: Acciones, Switch y Perfil */}
      <div className="flex items-center gap-6">
        
        {/* SWITCH (SOL/LUNA) */}
        <button 
          onClick={() => setIsLight(!isLight)}
          className="relative flex h-7 w-14 items-center rounded-full bg-blue-900/50 p-1 shadow-inner transition-all duration-300 border border-blue-400/30 group"
        >
          <div 
            className={`absolute z-10 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#004a99] shadow-md transition-all duration-300 ${
              isLight ? "left-1" : "left-8"
            }`}
          >
            {isLight ? <Sun size={12} strokeWidth={3} /> : <Moon size={12} strokeWidth={3} />}
          </div>
          
          <div className="flex w-full justify-between px-1.5 opacity-40 group-hover:opacity-60 transition-opacity">
            <Sun size={12} />
            <Moon size={12} />
          </div>
        </button>

        {/* LÍNEA DIVISORIA */}
        <div className="h-8 w-[1px] bg-blue-400/30" />

        {/* GRUPO DE ACCIONES */}
        <div className="flex items-center gap-4 border-r border-blue-400/40 pr-6">
          <button className="relative hover:text-blue-200 transition-colors p-2 hover:bg-white/5 rounded-full" title="Notificaciones">
            <Bell size={20} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full border border-[#004a99] bg-white"></span>
          </button>

          <button className="hover:text-blue-200 transition-colors p-2 hover:bg-white/5 rounded-full" title="Ajustes">
            <Settings size={20} />
          </button>
        </div>

        {/* INFO DEL USUARIO */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-[13px] font-semibold text-white leading-none truncate">ADMINISTRADOR</span>
            <span className="text-[11px] font-medium text-blue-100 opacity-80 mt-1">Keneth David</span>
          </div>
          
          <Avatar className="h-10 w-10 border-2 border-white/20 shadow-md transition-transform hover:scale-105">
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback className="bg-blue-800 text-white font-black text-xs">KD</AvatarFallback>
          </Avatar>
        </div>

      </div>
    </nav>
  )
}