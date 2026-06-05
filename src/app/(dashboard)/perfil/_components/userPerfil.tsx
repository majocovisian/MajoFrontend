"use client"
import * as React from "react"
import { 
  User, Mail, MapPin, Phone, Lock, 
  Clock, Edit2, ShieldCheck, 
  Briefcase, Globe, Smartphone, Hash, LogOut, ChevronRight
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

// --- INTERFAZ PARA INPUTS (Evita errores de TypeScript) ---
interface InputGroupProps {
  label: string;
  value: string;
  icon: React.ElementType;
  states?: string[];
  className?: string;
  isPassword?: boolean;
}

export function UserPerfil({ role }: { role: string }) {
  
  return (
    // CONTENEDOR PRINCIPAL: bg-fixed ayuda a que el fondo no se mueva al hacer scroll
    <div className="w-full h-[calc(100vh-70px)] overflow-y-auto no-scrollbar bg-cover bg-fixed font-sans" 
         style={{ backgroundImage: "url('https://images.unsplash.com/photo-1549887552-cb1071d3e5ca?q=80&w=2000')" }}>
      
      <div className="max-w-[1400px] mx-auto px-6 pt-6 pb-20 space-y-5">
        
        {/* PARTE 1: HEADER (Banner y Perfil) */}
        <div className="relative rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-white">
          <div className="h-40 w-full relative overflow-hidden bg-slate-100">
             <img src="https://images.unsplash.com/photo-1549887552-cb1071d3e5ca?q=80&w=2000" className="w-full h-full object-cover" alt="banner" />
             <Button size="icon" variant="ghost" className="absolute top-4 right-4 text-white/70 hover:text-white bg-black/20 hover:bg-black/40 rounded-xl">
                <Edit2 size={18} />
             </Button>
          </div>

          <div className="flex items-center px-10 py-4 gap-10 relative">
            <div className="relative -mt-24">
              <div className="h-44 w-44 rounded-2xl overflow-hidden border-4 border-white shadow-xl bg-slate-200 group">
                <img 
                  src="https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=500" 
                  alt="Profile" 
                  className="h-full w-full object-cover"
                />
                <div className="absolute top-3 right-3 p-2 bg-white/80 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                   <Edit2 size={16} className="text-slate-700"/>
                </div>
                <div className="absolute bottom-3 right-3 h-4 w-4 rounded-full bg-emerald-500 border-2 border-white shadow-sm" />
              </div>
            </div>

            <div className="flex-1 space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <Badge variant="outline" className="rounded-full px-4 py-0.5 text-slate-500 border-slate-200 font-medium bg-white text-[10px]">Administrador</Badge>
                  <Badge variant="outline" className="rounded-full px-4 py-0.5 text-slate-500 border-slate-200 font-medium bg-white text-[10px]">CEO</Badge>
                </div>
                <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 rounded-full px-4 py-1 font-bold text-[10px] border border-emerald-200">
                  ● Activo
                </Badge>
              </div>

              <div className="flex items-end justify-between border-t border-slate-50 pt-3">
                <div className="space-y-0.5">
                  <h1 className="text-xl font-bold text-slate-800 tracking-tight">Keneth David Jara Vivela</h1>
                  <div className="flex gap-6 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1.5"><User size={13} className="text-slate-400"/> Leonardo Mathias Yaranga Romero</span>
                    <span className="flex items-center gap-1.5 border-b border-slate-200 pb-0.5"><Mail size={13} className="text-slate-400"/> leonardoMathias@gmail.com</span>
                    <span className="flex items-center gap-1.5"><MapPin size={13} className="text-slate-400"/> Perú</span>
                  </div>
                </div>
                <Button variant="outline" className="rounded-xl border-slate-200 text-slate-600 h-8 px-6 font-bold text-[10px] hover:bg-slate-50 shadow-sm">
                  <Edit2 size={13} className="mr-2"/> Editar
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* PARTE 2: MÉTRICAS (Resumen Ejecutivo) */}
        <div className="grid grid-cols-5 gap-4">
          {[
            { val: "9 meses", lab: "en la empresa" },
            { val: "Asesor", lab: "Perfil" },
            { val: "Activo", lab: "Estado" },
            { val: "Presencial", lab: "Modalidad" },
            { isLogo: true }
          ].map((item, i) => (
            <Card key={i} className="bg-white/95 border-slate-200 rounded-2xl h-24 flex flex-col items-center justify-center shadow-sm">
              {item.isLogo ? (
                <div className="flex items-center gap-2">
                  <img src="/images/logo-completo.png" alt="Logo" className="h-40 w-40 object-contain" />
                </div>
              ) : (
                <>
                  <span className="text-xl font-bold text-slate-800 tracking-tight">{item.val}</span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{item.lab}</span>
                </>
              )}
            </Card>
          ))}
        </div>

        {/* PARTE 3: INFORMACIÓN DETALLADA (SLIM MODE para zoom 100%) */}
        <div className="grid grid-cols-12 gap-4 items-start">
          
          <div className="col-span-5 space-y-4">
            <Card className="p-4 rounded-xl border-slate-200 bg-white shadow-sm">
              <h3 className="text-[11px] font-bold text-slate-800 mb-4 flex items-center gap-2 uppercase tracking-tight">
                <Mail size={14} className="text-slate-400"/> Información de Contacto
              </h3>
              <div className="grid grid-cols-2 gap-x-3 gap-y-4">
                <InputGroupFinal label="Teléfono/WhatsApp" value="999801829" icon={Phone} states={['Opcional', 'Editable']} />
                <InputGroupFinal label="Gmail Personal" value="leonardo@gmail.com" icon={Mail} states={['Opcional', 'Editable']} />
              </div>
            </Card>

            <Card className="p-4 rounded-xl border-slate-200 bg-white shadow-sm">
              <h3 className="text-[11px] font-bold text-slate-800 mb-4 flex items-center gap-2 uppercase tracking-tight">
                <Clock size={14} className="text-slate-400"/> Horarios
              </h3>
              <div className="grid grid-cols-2 gap-x-3 gap-y-4">
                <InputGroupFinal label="Entrada" value="7:00 AM" icon={Clock} states={['Oblig.', 'No Edit.']} />
                <InputGroupFinal label="Salida" value="7:00 PM" icon={Clock} states={['Oblig.', 'No Edit.']} />
              </div>
            </Card>
          </div>

          <div className="col-span-4">
            <Card className="p-4 rounded-xl border-slate-200 bg-white shadow-sm h-full">
              <h3 className="text-[11px] font-bold text-slate-800 mb-4 flex items-center gap-2 uppercase tracking-tight">
                <User size={14} className="text-slate-400"/> Información de Trabajador
              </h3>
              <div className="grid grid-cols-2 gap-x-3 gap-y-4">
                <InputGroupFinal label="Nombres" value="Leonardo Mathias" icon={User} states={['Oblig.', 'No Edit.']} />
                <InputGroupFinal label="Apellidos" value="Yaranga Romero" icon={User} states={['Oblig.', 'No Edit.']} />
                <InputGroupFinal label="Usuario Corp." value="leonardo.majo" icon={Mail} states={['Oblig.', 'No Edit.']} className="col-span-2" />
                <InputGroupFinal label="Contraseña" value="leo1827" icon={Lock} states={['Oblig.', 'No Edit.']} isPassword />
                <InputGroupFinal label="Ubicación" value="Asoc. Las Viviendas" icon={MapPin} states={['Oblig.', 'Edit.']} className="col-span-2" />
              </div>
            </Card>
          </div>

          <div className="col-span-3">
            <Card className="p-4 rounded-xl border-slate-200 bg-white shadow-sm h-full">
               <h3 className="text-[11px] font-bold text-slate-800 mb-4 uppercase tracking-tight">Info Rápida</h3>
               <div className="space-y-2">
                 {[
                   { l: "Ingreso:", v: "7:00 AM" },
                   { l: "Salida:", v: "7:00 PM" },
                   { l: "Modalidad:", v: "Presencial" },
                   { l: "Distrito:", v: "Lima" },
                   { l: "Empresa:", v: "Majo Covisians" },
                 ].map((inf, i) => (
                   <div key={i} className="flex justify-between items-center py-2 px-3 bg-slate-50/50 rounded-lg border border-slate-100">
                      <span className="text-[10px] font-medium text-slate-500">{inf.l}</span>
                      <span className="text-[10px] font-bold text-slate-800">{inf.v}</span>
                   </div>
                 ))}
               </div>
            </Card>
          </div>

        </div>
      </div>
    </div>
  )
}

// --- COMPONENTE HIJO (Optimizado para no desbordar) ---
function InputGroupFinal({ label, value, icon: Icon, states, className, isPassword }: InputGroupProps) {
  return (
    <div className={`space-y-1 ${className}`}>
      {/* Label y Badges: text-[9px] y text-[7px] para que no se amontonen */}
      <div className="flex items-center justify-between gap-1 min-h-[18px] px-0.5">
        <label className="text-[9px] font-bold text-slate-700 uppercase tracking-tighter truncate max-w-[90px]">
          {label}
        </label>
        <div className="flex gap-0.5 flex-shrink-0">
          {states?.map((s) => (
            <span 
              key={s} 
              className={`text-[7px] px-1.5 py-0.5 rounded-sm font-bold border leading-none ${
                s.includes('No Edit') ? 'bg-gray-100 text-gray-500 border-gray-200' :
                s.includes('Oblig') ? 'bg-red-50 text-red-500 border-red-100' : 
                s.includes('Edit') ? 'bg-emerald-50 text-emerald-500 border-emerald-100' : 
                s.includes('Opcional') ? 'bg-amber-50 text-amber-600 border-amber-100' :
                'bg-slate-100 text-slate-400 border-slate-200'
              }`}
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* Input compacto (h-8) con icono */}
      <div className="relative group">
        <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
          <Icon size={12} />
        </div>
        <Input 
          readOnly 
          type={isPassword ? "password" : "text"}
          value={value} 
          className="h-8 pl-8 pr-2 bg-white border-slate-200 rounded-md text-[10px] font-medium text-slate-700 shadow-none focus-visible:ring-1 focus-visible:ring-blue-100 transition-all"
        />
      </div>
    </div>
  )
}