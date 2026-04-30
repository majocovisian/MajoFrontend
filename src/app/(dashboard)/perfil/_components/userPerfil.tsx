"use client"
import * as React from "react"
import { 
  User, Mail, MapPin, Phone, Lock, 
  Clock, Edit2, ShieldCheck, 
  Briefcase, Globe, Smartphone, Hash
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

export function UserPerfil({ role }: { role: string }) {
  
  const getRoleLabel = () => {
    switch (role) {
      case 'admin': return 'Administrador';
      case 'supervisor': return 'Supervisor / CEO';
      case 'employee':
      case 'empleado': return 'Empleado';
      default: return 'Usuario';
    }
  };

  const getRankLabel = () => {
    switch (role) {
      case 'admin': return 'Admin';
      case 'supervisor': return 'Supervisor';
      case 'employee':
      case 'empleado': return 'Empleado';
      default: return 'Usuario';
    }
  };

  return (
    <div className="w-full h-[calc(100vh-70px)] overflow-y-auto no-scrollbar bg-slate-50/50 font-inter">
      
      <div className="max-w-[1300px] mx-auto px-8 pt-8 pb-20 space-y-6">
        
        {/* SECCIÓN SUPERIOR: DISEÑO SOBRIO */}
        <div className="relative rounded-xl overflow-hidden shadow-md bg-white border border-slate-200">
          {/* Banner con degradado profesional */}
          <div className="h-40 w-full bg-[#003366] relative overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
            <Button size="icon" variant="ghost" className="absolute top-4 right-4 text-white/50 hover:text-white hover:bg-white/10 rounded-md">
                <Edit2 size={14} />
            </Button>
          </div>

          {/* Barra de Datos - Border Radius Reducido */}
          <div className="flex items-center px-8 py-5 gap-8 relative">
            <div className="relative -mt-24">
              <Avatar className="h-36 w-36 border-4 border-white shadow-lg rounded-xl overflow-hidden bg-slate-100">
                <AvatarImage src="https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=1974&auto=format&fit=crop" />
                <AvatarFallback>KD</AvatarFallback>
              </Avatar>
            </div>

            <div className="flex-1 flex items-center justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Keneth David Jara Vivela</h1>
                  <Badge className="bg-emerald-50 text-emerald-600 border border-emerald-100 px-3 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider">
                    ● Activo
                  </Badge>
                </div>
                <div className="flex items-center gap-6 text-slate-500">
                   <span className="flex items-center gap-1.5 text-[11px] font-medium"><Briefcase size={14} className="text-slate-400"/> {getRoleLabel()}</span>
                   <span className="flex items-center gap-1.5 text-[11px] font-medium"><MapPin size={14} className="text-slate-400"/> Lima, Perú</span>
                   <span className="flex items-center gap-1.5 text-[11px] font-medium"><Hash size={14} className="text-slate-400"/> ID: 4832</span>
                </div>
              </div>

              <Button variant="outline" className="h-9 text-[11px] font-bold uppercase tracking-widest px-6 rounded-md border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm">
                 <Edit2 size={14} className="mr-2"/> Gestionar Perfil
              </Button>
            </div>
          </div>
        </div>

        {/* CARDS DE ESTADO - FORMATO EJECUTIVO */}
        <div className="grid grid-cols-5 gap-4">
          {[
            { label: "Antigüedad", val: "2 meses" },
            { label: "Rango", val: getRankLabel() },
            { label: "Estatus", val: "Activo" },
            { label: "Régimen", val: "Presencial" },
            { label: "Corporación", val: "Majo Covisian", logo: true }
          ].map((item, i) => (
            <Card key={i} className="bg-white rounded-lg p-5 shadow-sm border border-slate-200 flex flex-col items-center justify-center h-24 transition-hover hover:border-blue-300">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{item.label}</p>
              <p className="text-lg font-bold text-slate-800">{item.val}</p>
            </Card>
          ))}
        </div>

        {/* CONTENIDO PRINCIPAL */}
        <div className="grid grid-cols-12 gap-6">
          
          {/* COLUMNA: DATOS DE CONTACTO */}
          <div className="col-span-4 space-y-6">
            <Card className="bg-white rounded-lg p-6 shadow-sm border border-slate-200">
              <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider mb-6 border-b pb-3 border-slate-100 flex items-center gap-2">
                <Mail size={14} className="text-blue-600"/> Información de Contacto
              </h3>
              <div className="space-y-5">
                <InputGroupFormal label="Teléfono Corporativo" value="+51 999 601 828" status="Opcional" />
                <InputGroupFormal label="Email Personal" value="kenethvivela@gmail.com" status="Editable" />
                <InputGroupFormal label="Horario de Entrada" value="07:00 AM" status="Fijo" />
                <InputGroupFormal label="Horario de Salida" value="07:00 PM" status="Fijo" />
              </div>
            </Card>
          </div>

          {/* COLUMNA: INFORMACIÓN PERSONAL */}
          <div className="col-span-5">
            <Card className="bg-white rounded-lg p-6 shadow-sm border border-slate-200 h-full">
              <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider mb-6 border-b pb-3 border-slate-100 flex items-center gap-2">
                <ShieldCheck size={14} className="text-blue-600"/> Datos del Colaborador
              </h3>
              <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                <InputGroupFormal label="Nombres" value="Keneth David" status="Bloqueado" />
                <InputGroupFormal label="Apellidos" value="Jara Vivela" status="Bloqueado" />
                <InputGroupFormal label="Usuario" value="keneth.majo" status="Bloqueado" />
                <InputGroupFormal label="Password" value="********" status="Bloqueado" />
                <InputGroupFormal label="Distrito" value="S.J.L." status="Editable" />
                <InputGroupFormal label="País" value="Perú" status="Editable" />
              </div>
            </Card>
          </div>

          {/* COLUMNA: ACCESO RÁPIDO */}
          <div className="col-span-3">
            <Card className="bg-white rounded-lg p-6 shadow-sm border border-slate-200 h-full">
               <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-6">Resumen Ejecutivo</h3>
               <div className="space-y-2.5">
                 {[
                   { l: "Modalidad", v: "Presencial" },
                   { l: "Sede", v: "Lima Centro" },
                   { l: "Departamento", v: "Gerencia" },
                   { l: "Jornada", v: "Completa" },
                   { l: "Equipo", v: "Directivo" },
                 ].map((inf, i) => (
                   <div key={i} className="flex justify-between items-center py-2 px-3 bg-slate-50/50 rounded-md border border-slate-100">
                      <span className="text-[9px] font-bold text-slate-400 uppercase">{inf.l}</span>
                      <span className="text-[10px] font-bold text-slate-700 uppercase">{inf.v}</span>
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

/* COMPONENTE DE INPUT FORMAL */
function InputGroupFormal({ label, value, status }: any) {
  const getStatusColor = (s: string) => {
    if (s === 'Bloqueado' || s === 'Fijo') return 'bg-slate-100 text-slate-400'
    if (s === 'Editable') return 'bg-blue-50 text-blue-600 border-blue-100 border'
    return 'bg-amber-50 text-amber-600'
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">{label}</label>
        <span className={`text-[7px] font-black px-1.5 py-0.5 rounded-sm uppercase tracking-tighter ${getStatusColor(status)}`}>
          {status}
        </span>
      </div>
      <div className="relative">
        <Input 
          readOnly 
          value={value} 
          className="h-8 bg-slate-50/50 border-slate-200 rounded-md text-[11px] font-medium text-slate-700 shadow-none focus-visible:ring-1 focus-visible:ring-blue-200"
        />
      </div>
    </div>
  )
}
