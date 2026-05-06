"use client"
import * as React from "react"
import { 
  User, Mail, MapPin, Phone, Lock, 
  Clock, Edit2, ShieldCheck, 
  Briefcase, Globe, Smartphone, Hash,
  Calendar, Award, Building2, UserCircle2,
  CalendarDays, Settings2, Camera,
  FileText, Shield, CreditCard, LogOut
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

export function UserPerfil({ role }: { role: string }) {
  const [currentTime, setCurrentTime] = React.useState(new Date())

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(clock)
  }, [])

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true })
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })

  const getRoleLabel = () => {
    switch (role) {
      case 'admin': return 'Administrador de Sistemas';
      case 'supervisor': return 'Supervisor Senior / CEO';
      case 'employee':
      case 'empleado': return 'Colaborador Operativo';
      default: return 'Usuario del Sistema';
    }
  };

  return (
    <div className="relative h-auto w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">
      
      <div className="relative z-10 space-y-8 flex flex-col w-full pb-10">

        {/* ── HEADER ── */}
        <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
              Perfil Corporativo
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              Expediente digital del colaborador — <span className="font-black text-[#0061bd]">Keneth David</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
            <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
          </div>
        </header>

        {/* ── FLAT DESIGN LAYOUT (NO SHADOWS) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 border border-slate-200 rounded-md overflow-hidden bg-white">
          
          {/* Columna Izquierda: Perfil e Imagen (Un solo contenedor) */}
          <div className="lg:col-span-4 border-r border-slate-200 p-8 flex flex-col items-center text-center space-y-6 bg-slate-50/30">
            <div className="w-full max-w-[240px] aspect-square relative rounded-md overflow-hidden border-2 border-slate-200">
              <img 
                src="https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=1974&auto=format&fit=crop" 
                alt="Keneth David"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-sm p-2">
                <p className="text-[10px] font-bold text-white uppercase tracking-widest">Foto de Perfil</p>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black text-slate-900 leading-tight">Keneth David<br/>Jara Vivela</h2>
              <p className="text-xs font-bold text-[#0061bd] uppercase tracking-tighter">{getRoleLabel()}</p>
            </div>

            <div className="w-full pt-4 space-y-2">
              <Button className="w-full bg-[#004a99] hover:bg-[#003a7a] text-white font-bold text-xs rounded-md h-11 uppercase tracking-tighter transition-none">
                <Camera className="w-4 h-4 mr-2" /> Cambiar Imagen
              </Button>
              <Button variant="outline" className="w-full border-slate-200 text-slate-600 font-bold text-xs rounded-md h-11 uppercase tracking-tighter transition-none">
                <Edit2 className="w-4 h-4 mr-2" /> Editar Información
              </Button>
            </div>

            <div className="w-full pt-6 border-t border-slate-200 flex flex-col gap-4">
               <div className="flex justify-between items-center px-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Estado:</span>
                  <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200 font-black text-[9px] px-2 py-0">ACTIVO</Badge>
               </div>
               <div className="flex justify-between items-center px-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Sede:</span>
                  <span className="text-[10px] font-black text-slate-700 uppercase">Lima Centro</span>
               </div>
               <div className="flex justify-between items-center px-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">ID:</span>
                  <span className="text-[10px] font-black text-slate-700 uppercase">#4832</span>
               </div>
            </div>
          </div>

          {/* Columna Derecha: Información y Secciones */}
          <div className="lg:col-span-8 p-0 flex flex-col">
            
            {/* Banner superior de la columna derecha (Opcional, estilo plano) */}
            <div className="p-8 border-b border-slate-200 bg-white">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <QuickStat label="Antigüedad" value="2.4 Años" sub="Desde Ene 2022" />
                <QuickStat label="Departamento" value="Sistemas" sub="Gerencia IT" />
                <QuickStat label="Régimen" value="Presencial" sub="Completo" />
              </div>
            </div>

            {/* Grid de Información Detallada */}
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
              
              <div className="space-y-8">
                <div>
                  <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest mb-6 flex items-center gap-2">
                    <UserCircle2 className="w-4 h-4" /> Datos Personales
                  </h3>
                  <div className="space-y-5">
                    <FlatDetailItem label="Nombres" value="Keneth David" />
                    <FlatDetailItem label="Apellidos" value="Jara Vivela" />
                    <FlatDetailItem label="Nacionalidad" value="Peruana" />
                    <FlatDetailItem label="Fecha Nacimiento" value="14/07/1995" />
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest mb-6 flex items-center gap-2">
                    <Phone className="w-4 h-4" /> Contacto
                  </h3>
                  <div className="space-y-5">
                    <FlatDetailItem label="Teléfono" value="+51 999 601 828" />
                    <FlatDetailItem label="Email Personal" value="keneth.vivela@gmail.com" />
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <div>
                  <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest mb-6 flex items-center gap-2">
                    <Shield className="w-4 h-4" /> Seguridad de Cuenta
                  </h3>
                  <div className="space-y-5">
                    <FlatDetailItem label="Usuario Sistema" value="keneth.majo" />
                    <FlatDetailItem label="Email Corporativo" value="keneth.david@majo.pe" />
                    <FlatDetailItem label="Último Acceso" value="Hoy, 08:30 AM" />
                  </div>
                </div>

                <div className="bg-slate-50 p-6 rounded-md border border-slate-200">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Acciones de Cuenta</h4>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1 border-slate-300 text-slate-700 font-bold text-[10px] h-9 rounded-md uppercase">
                       <Lock className="w-3 h-3 mr-2" /> Seguridad
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 border-red-200 text-red-600 hover:bg-red-50 font-bold text-[10px] h-9 rounded-md uppercase">
                       <LogOut className="w-3 h-3 mr-2" /> Cerrar Sesión
                    </Button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

/* ── COMPONENTES AUXILIARES PLANOS ── */

function QuickStat({ label, value, sub }: any) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">{label}</p>
      <p className="text-xl font-black text-slate-800 leading-none">{value}</p>
      <p className="text-[9px] font-bold text-[#00a3e0] uppercase">{sub}</p>
    </div>
  )
}

function FlatDetailItem({ label, value }: any) {
  return (
    <div className="flex flex-col space-y-1">
      <label className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{label}</label>
      <div className="text-sm font-bold text-slate-700 tracking-tight border-b border-slate-100 pb-1">
        {value}
      </div>
    </div>
  )
}
