"use client"
import * as React from "react"
import { useState, useEffect } from "react"
import Link from "next/link" 
import { useTheme } from "next-themes"
import {
  Bell,
  Settings,
  Sun,
  Moon
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar"

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  
  const [userRole, setUserRole] = useState("Empleado");

  useEffect(() => {
    const role = localStorage.getItem("userRole");
    if (role === "admin") setUserRole("Administrador");
    else if (role === "supervisor") setUserRole("Supervisor");
    else setUserRole("Empleado");
  }, []);

  const isLight = theme !== "dark";

  return (
    <nav
      className={`fixed top-0 right-0 z-40 flex h-16 
        duration-300 ease-linear
        items-center justify-between bg-[#004a99] dark:bg-[#001a2e] px-8 text-white shadow-lg font-inter w-full transition-none
        
        ${isCollapsed 
          ? "md:w-[calc(100%-var(--sidebar-width-icon))] md:transition-all" // Ancho cuando el sidebar es solo iconos
          : "md:w-[calc(100%-var(--sidebar-width))] md:trasition-all"      // Ancho cuando el sidebar está expandido
        }`}
    >
      <div className="flex items-center gap-4">
        <SidebarTrigger className="-ml-1 text-white hover:bg-white/10 dark:hover:bg-white/20 transition-colors rounded-md cursor-pointer" />
      </div>

      <div className="flex items-center gap-6">
        {/* BOTÓN THEME */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="relative flex h-7 w-14 items-center rounded-full bg-blue-900/50 dark:bg-slate-700 p-1 transition-colors shadow-inner cursor-pointer"
        >
          <div className={`absolute h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-300 flex items-center justify-center text-blue-600 ${isLight ? 'translate-x-0' : 'translate-x-7'}`}>
            {isLight ? <Sun size={12} /> : <Moon size={12} />}
          </div>
          <div className="flex w-full justify-between px-1.5 text-blue-200 dark:text-slate-400">
            <Sun size={12} />
            <Moon size={12} />
          </div>
        </button>

        <div className="h-8 w-[1px] bg-blue-400/30 dark:bg-slate-600" />

        <div className="flex items-center gap-4 border-r border-blue-400/40 dark:border-slate-600 pr-6">

          {/* CAMPANA CON REDIRECCIÓN DIRECTA */}
          <Link href="/noticias" className="relative">
            <button className="relative hover:text-blue-200 dark:hover:text-white transition-colors p-2 hover:bg-white/5 dark:hover:bg-white/10 rounded-full cursor-pointer">
              <Bell size={20} />
              {/* El punto rojo de notificación */}
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border border-[#004a99] dark:border-[#001a2e] bg-red-500 animate-pulse"></span>
            </button>
          </Link>

          <button className="hover:text-blue-200 dark:hover:text-white transition-colors p-2 hover:bg-white/5 dark:hover:bg-white/10 rounded-full cursor-pointer" title="Ajustes">
            <Settings size={20} />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-[13px] font-semibold text-white dark:text-white leading-none truncate uppercase tracking-tighter">{userRole}</span>
            <span className="text-[11px] font-medium text-blue-100 dark:text-slate-300 mt-1 uppercase tracking-widest">Keneth David</span>
          </div>
          <Avatar className="h-10 w-10 border-2 border-blue-400/30 dark:border-slate-600 shadow-md">
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback>KD</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </nav>
  )
}