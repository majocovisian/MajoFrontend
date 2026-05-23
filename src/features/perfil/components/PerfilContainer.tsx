"use client";

import * as React from "react";
import { usePerfil } from "../hooks/usePerfil";
import { PerfilSidebar } from "./PerfilSidebar";
import { PerfilQuickStats } from "./PerfilQuickStats";
import { PerfilPersonalData } from "./PerfilPersonalData";
import { PerfilContactData } from "./PerfilContactData";
import { PerfilSecurityData } from "./PerfilSecurityData";

export function PerfilContainer() {
  const { profile } = usePerfil();
  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true });
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const getRoleLabel = () => {
    switch (profile.role) {
      case 'admin': return 'Administrador de Sistemas';
      case 'supervisor': return 'Supervisor Senior / CEO';
      case 'empleado': return 'Colaborador Operativo';
      default: return 'Usuario del Sistema';
    }
  };

  return (
    <div className="relative h-auto w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500 text-left">
      
      <div className="relative z-10 space-y-8 flex flex-col w-full pb-10">

        {/* HEADER */}
        <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200 text-left">
          <div className="space-y-1 text-left">
            <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">Perfil Corporativo</h1>
            <p className="text-sm text-slate-500 font-medium">Expediente digital del colaborador — <span className="font-black text-[#0061bd]">{profile.nombres} {profile.apellidos}</span></p>
          </div>
          <div className="text-right">
            <p suppressHydrationWarning className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
            <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
          </div>
        </header>

        {/* LAYOUT CONTAINER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 border border-slate-200 rounded-md overflow-hidden bg-white">
          
          {/* Columna Izquierda: Sidebar (Component 1) */}
          <div className="lg:col-span-4 border-r border-slate-200">
             <PerfilSidebar profile={profile} roleLabel={getRoleLabel()} />
          </div>

          {/* Columna Derecha */}
          <div className="lg:col-span-8 p-0 flex flex-col">
            
            {/* Quick Stats (Component 2) */}
            <PerfilQuickStats profile={profile} />

            {/* Content Body */}
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
              
              <div className="space-y-8">
                {/* Personal Data (Component 3) */}
                <PerfilPersonalData profile={profile} />

                {/* Contact Data (Component 4) */}
                <PerfilContactData profile={profile} />
              </div>

              <div className="space-y-8">
                {/* Security Data (Component 5) */}
                <PerfilSecurityData profile={profile} />
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
