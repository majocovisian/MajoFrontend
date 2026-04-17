"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation" //Importacion de navegacion
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import {
  User, Camera, Mail, Phone, Lock, AtSign, Calendar,
  Briefcase, Clock, GraduationCap, Library,
  MapPin, Globe, Landmark, CreditCard, Building2,
  Baby, FileText, Cake, PlusCircle, FileUp, ChevronDown, Users2, Loader2
} from "lucide-react"


export function SignupForm({ className, ...props }: React.ComponentProps<"form">) {

  const router = useRouter() // Inicializamos el router
  const [isLoading, setIsLoading] = useState(false)

  // 1. Agrega este estado dentro de SignupForm
  const [formData, setFormData] = useState({
    nombres: "",
    dni: "",
    password: ""
  })


  // --- ESTADOS ---
  const [relacion, setRelacion] = useState("regular")
  const [tieneHijos, setTieneHijos] = useState(false)
  const [hijos, setHijos] = useState([{ id: Date.now() }])
  const [paisSeleccionado, setPaisSeleccionado] = useState("")

  // --- LÓGICA DINÁMICA DE HIJOS ---
  const agregarHijo = () => setHijos([...hijos, { id: Date.now() }])
  const eliminarUltimoHijo = () => {
    if (hijos.length > 1) setHijos(hijos.slice(0, -1))
    else setTieneHijos(false)
  }

  // --- DATOS DE UBICACIÓN ---
  const datosUbicacion: Record<string, string[]> = {
    "Perú": ["Lima", "Arequipa", "Trujillo", "Cusco", "Piura"],
    "Colombia": ["Bogotá", "Medellín", "Cali", "Barranquilla"],
    "Chile": ["Santiago", "Valparaíso", "Concepción", "Antofagasta"],
    "México": ["CDMX", "Guadalajara", "Monterrey", "Puebla"]
  };

  // 2. Modifica handleRegister
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validación básica (puedes ver el mensaje de tu imagen aquí)
    if (!formData.nombres || !formData.dni || !formData.password) {
      alert("Por favor, completa los campos obligatorios (Nombres, DNI y Contraseña)")
      return
    }

    setIsLoading(true)

    // Guardamos los datos para que el Login los reconozca
    localStorage.setItem("userCredentials", JSON.stringify(formData))

    setTimeout(() => {
      setIsLoading(false)
      router.push("/login")
    }, 2000)
  }


  return (
    <form
      onSubmit={handleRegister} // <--- Conectamos la función al formulario
      className={cn("space-y-12 pb-10", className)}
      {...props}
    >
      {/* TÍTULO PRINCIPAL */}
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Crea tu cuenta corporativa
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Bienvenido a la plataforma de gestión de Majo Covisian. Complete la información para habilitar su acceso.
        </p>
      </div>

      {/* 01. SECCIÓN: RELACIÓN LABORAL */}
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <span className="bg-blue-50 dark:bg-blue-900/30 text-[#0056b3] dark:text-blue-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-blue-100 dark:border-blue-800">
            01. Relación Laboral
          </span>
          <div className="h-[1px] flex-1 bg-slate-100 dark:bg-white/10"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="relative cursor-pointer" onClick={() => setRelacion("regular")}>
            <input type="radio" name="relacion_laboral" checked={relacion === "regular"} className="peer sr-only" readOnly />
            <div className="p-4 rounded-2xl flex items-center gap-4 border-2 border-slate-100 dark:border-white/5 bg-white dark:bg-card transition-all peer-checked:border-[#0056b3] dark:peer-checked:border-blue-500 peer-checked:ring-4 peer-checked:ring-blue-50 dark:peer-checked:ring-blue-900/20 opacity-60 peer-checked:opacity-100">
              <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-xl text-slate-400 peer-checked:text-[#0056b3] dark:peer-checked:text-blue-400">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-sm text-slate-600 dark:text-slate-300">Empleado Regular</p>
                <p className="text-[10px] text-slate-400">Contrato laboral estándar</p>
              </div>
            </div>
          </label>

          <label className="relative cursor-pointer" onClick={() => setRelacion("practicante")}>
            <input type="radio" name="relacion_laboral" checked={relacion === "practicante"} className="peer sr-only" readOnly />
            <div className="p-4 rounded-2xl flex items-center gap-4 border-2 border-slate-100 dark:border-white/5 bg-white dark:bg-card transition-all peer-checked:border-[#0056b3] dark:peer-checked:border-blue-500 peer-checked:ring-4 peer-checked:ring-blue-50 dark:peer-checked:ring-blue-900/20 opacity-60 peer-checked:opacity-100">
              <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-xl text-slate-400 peer-checked:text-[#0056b3] dark:peer-checked:text-blue-400">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-sm text-slate-600 dark:text-slate-300">Practicante</p>
                <p className="text-[10px] text-slate-400">Convenio de aprendizaje</p>
              </div>
            </div>
          </label>
        </div>

        {/* PANEL ACADÉMICO PARA PRACTICANTES */}
        {relacion === "practicante" && (
          <div className="p-8 bg-blue-50/50 dark:bg-blue-950/20 rounded-[2.5rem] border border-blue-100 dark:border-blue-900/30 animate-in fade-in slide-in-from-top-2 duration-300 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputGroup label="Institución" icon={<Building2 className="w-4 h-4" />} placeholder="Ej: Universidad..." />
              <InputGroup label="Carrera" icon={<Briefcase className="w-4 h-4" />} placeholder="Ej: Administración..." />
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase text-slate-500 ml-1">Ciclo Actual</label>
                <select className="h-11 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 text-sm dark:text-slate-300 appearance-none outline-none focus:border-blue-400">
                  <option className="dark:bg-slate-900">Selecciona Ciclo</option>
                  <option className="dark:bg-slate-900">5to Ciclo</option>
                  <option className="dark:bg-slate-900">6to Ciclo</option>
                </select>
              </div>
              <InputGroup label="Inicio de Prácticas" icon={<Calendar className="w-4 h-4" />} type="date" />
            </div>
          </div>
        )}
      </div>

      {/* 02. SECCIÓN: INFORMACIÓN PERSONAL */}
      <div className="bg-white dark:bg-card p-10 rounded-[2.5rem] border border-slate-100 dark:border-white/10 shadow-sm space-y-8 w-full transition-colors duration-500">
        <div className="flex items-center gap-4">
          <span className="bg-[#eef4ff] dark:bg-blue-950/50 text-[#0056b3] dark:text-blue-400 px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider">
            02. Información Personal
          </span>
          <div className="h-[1px] flex-1 bg-slate-100 dark:bg-white/10"></div>
        </div>

        {/* Foto + Campos Superiores */}
        <div className="grid grid-cols-1 xl:grid-cols-[220px_1fr] gap-10">
          <div className="flex flex-col items-center pt-6">
            <div className="relative group">
              <div className="w-36 h-36 rounded-full border-2 border-dashed border-slate-200 dark:border-white/20 bg-slate-50 dark:bg-white/5 flex items-center justify-center overflow-hidden">
                <Camera className="w-12 h-12 text-slate-300 dark:text-slate-600" />
              </div>
              <button type="button" className="absolute bottom-2 right-1 bg-[#0056b3] p-2.5 rounded-full text-white border-4 border-white dark:border-card shadow-lg hover:scale-110 transition-transform">
                <PlusCircle className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Foto de Perfil</p>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputGroup label="Nombres" icon={<User className="w-4 h-4" />} placeholder="Tus nombres" value={formData.nombres}
                onChange={(e: any) => setFormData({ ...formData, nombres: e.target.value })} />
              <InputGroup label="Apellidos" icon={<User className="w-4 h-4" />} placeholder="Tus apellidos" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputGroup label="Usuario de Red" icon={<AtSign className="w-4 h-4" />} placeholder="m.apellido" />
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500 ml-1">Cargo</label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <select className="h-11 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 pl-10 pr-10 text-sm text-slate-600 dark:text-slate-300 appearance-none outline-none focus:border-blue-400">
                    <option className="dark:bg-slate-900">Seleccione Cargo</option>
                    <option className="dark:bg-slate-900" value="ventas">Ventas / Call Center</option>
                    <option className="dark:bg-slate-900" value="admin">Administrativo</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputGroup label="Contraseña" icon={<Lock className="w-4 h-4" />} placeholder="••••••••" type="password" value={formData.password} onChange={(e: any) => setFormData({ ...formData, password: e.target.value })} />
              <InputGroup label="Confirmar" icon={<Lock className="w-4 h-4" />} placeholder="••••••••" type="password" />
            </div>
          </div>
        </div>

        {/* Campos de contacto y horario */}
        <div className="pt-4 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500 ml-1">Horario</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select className="h-11 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 pl-10 pr-10 text-sm text-slate-600 dark:text-slate-300 appearance-none outline-none">
                  <option className="dark:bg-slate-900">Seleccione Horario</option>
                  <option className="dark:bg-slate-900">Mañana (08:00 - 17:00)</option>
                  <option className="dark:bg-slate-900">Tarde (14:00 - 22:00)</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <InputGroup label="Fec. Nacimiento" icon={<Calendar className="w-4 h-4" />} type="date" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500 ml-1">Documento</label>
              <div className="relative">
                <select className="h-11 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 text-sm text-slate-600 dark:text-slate-300 appearance-none outline-none">
                  <option className="dark:bg-slate-900">DNI</option>
                  <option className="dark:bg-slate-900">Carnet Extranjería</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <InputGroup label="Número de Documento" icon={<FileText className="w-4 h-4" />} placeholder="Nro de documento" value={formData.dni} onChange={(e: any) => setFormData({ ...formData, dni: e.target.value })} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputGroup label="Email Personal" icon={<Mail className="w-4 h-4" />} placeholder="ejemplo@correo.com" />
            <InputGroup label="Teléfono" icon={<Phone className="w-4 h-4" />} placeholder="+51 900 000 000" />
          </div>
        </div>
      </div>

      {/* 03. SECCIÓN: UBICACIÓN Y BANCO */}
      <div className="p-8 bg-slate-50/50 dark:bg-white/5 rounded-[2.5rem] border border-slate-100 dark:border-white/10 space-y-6">
        <div className="flex items-center gap-2 text-[#0056b3] dark:text-blue-400">
          <MapPin className="w-4 h-4" />
          <span className="text-[10px] font-bold uppercase tracking-wider">Ubicación y Domicilio</span>
        </div>

        <div className="grid grid-cols-1 gap-5">
          <InputGroup label="Dirección Completa" icon={<MapPin className="w-4 h-4" />} placeholder="Calle, Número, Departamento..." />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase text-slate-500 ml-1">País</label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select
                  value={paisSeleccionado}
                  onChange={(e) => setPaisSeleccionado(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 pl-10 pr-10 text-sm text-slate-600 dark:text-slate-300 appearance-none outline-none"
                >
                  <option value="" className="dark:bg-slate-900">Seleccione País</option>
                  {Object.keys(datosUbicacion).map(p => <option key={p} value={p} className="dark:bg-slate-900">{p}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase text-slate-500 ml-1">Ciudad / Distrito</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select
                  disabled={!paisSeleccionado}
                  className="h-11 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 pl-10 pr-10 text-sm text-slate-600 dark:text-slate-300 appearance-none outline-none disabled:opacity-50"
                >
                  <option value="" className="dark:bg-slate-900">{!paisSeleccionado ? "Elija un país" : "Seleccione ciudad"}</option>
                  {paisSeleccionado && datosUbicacion[paisSeleccionado].map(c => <option key={c} value={c} className="dark:bg-slate-900">{c}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-slate-100 dark:border-white/5">
          <InputGroup label="Banco" icon={<Landmark className="w-4 h-4" />} placeholder="Entidad Bancaria" />
          <InputGroup label="CCI (Interbancario)" icon={<CreditCard className="w-4 h-4" />} placeholder="000-000-00000000000-00" />
        </div>
      </div>

      {/* 04. SECCIÓN: INFORMACIÓN FAMILIAR */}
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <span className="bg-blue-50 dark:bg-blue-900/30 text-[#0056b3] dark:text-blue-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-blue-100 dark:border-blue-800">
            03. Información Familiar
          </span>
          <div className="h-[1px] flex-1 bg-slate-100 dark:bg-white/10"></div>
        </div>

        <div className="p-6 bg-white dark:bg-card rounded-3xl border border-slate-100 dark:border-white/10 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-2xl text-[#0056b3] dark:text-blue-400">
              <Users2 className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">Cargas Familiares</p>
              <p className="text-xs text-slate-400">¿Tiene hijos dependientes?</p>
            </div>
          </div>
          <Switch checked={tieneHijos} onCheckedChange={setTieneHijos} className="data-[state=checked]:bg-[#0056b3]" />
        </div>

        {tieneHijos && (
          <div className="p-8 bg-slate-50/50 dark:bg-white/5 rounded-[2.5rem] border border-slate-100 dark:border-white/10 space-y-10 animate-in fade-in slide-in-from-top-2 duration-300">
            {hijos.map((hijo, index) => (
              <div key={hijo.id} className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8 border-b border-slate-100 dark:border-white/5 pb-8 last:border-0 last:pb-0">
                <div className="space-y-6">
                  <InputGroup label={`Nombre Hijo/a #${index + 1}`} icon={<Baby className="w-4 h-4" />} placeholder="Nombre completo" />
                  <div className="grid grid-cols-2 gap-4">
                    <InputGroup label="DNI" icon={<FileText className="w-4 h-4" />} placeholder="Nro DNI" />
                    <InputGroup label="Edad" icon={<Cake className="w-4 h-4" />} placeholder="Edad" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500 ml-1">Documento Hijo</label>
                  <div className="border-2 border-dashed border-slate-200 dark:border-white/10 bg-white dark:bg-card rounded-2xl h-[160px] flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-blue-50/50 dark:hover:bg-white/10 transition-colors">
                    <FileUp className="w-5 h-5 text-slate-400" />
                    <p className="font-bold text-[10px] text-slate-500 uppercase">Subir Documento</p>
                  </div>
                </div>
              </div>
            ))}
            <div className="flex gap-4">
              <Button type="button" variant="ghost" onClick={agregarHijo} className="text-[#0056b3] dark:text-blue-400 font-bold px-4 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20">
                <PlusCircle className="w-4 h-4 mr-2" /> Añadir otro
              </Button>
              <Button type="button" variant="ghost" onClick={eliminarUltimoHijo} className="text-red-500 font-bold px-4 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20">
                Quitar último
              </Button>
            </div>
          </div>
        )}

        <div className="max-w-xs">
          <Input className="h-12 rounded-xl border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-center placeholder:text-slate-300" placeholder="Código de Registro" />
        </div>
      </div>

      {/* BOTONES FINALES */}
      <div className="flex flex-col md:flex-row gap-4 pt-8 border-t border-slate-100 dark:border-white/5">
        <Button
          type="submit"
          disabled={isLoading}
          className="flex-1 h-14 bg-[#0056b3] hover:bg-[#004494] text-white font-bold rounded-2xl shadow-xl transition-all disabled:opacity-70"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Procesando registro...
            </>
          ) : (
            "Completar Registro"
          )}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex-1 h-14 rounded-2xl text-slate-500"
          onClick={() => router.push("/")}
        >
          Cancelar
        </Button>
      </div>

    </form>
  )
} //


// FUNCIÓN DE GRUPO DE INPUTS (Auxiliar)
function InputGroup({ label, icon, ...props }: any) {
  return (
    <div className="space-y-2 w-full">
      {label && <label className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-500 ml-1">{label}</label>}
      <div className="relative group">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
          {icon}
        </div>
        <Input
          {...props}
          className={cn(
            "pl-10 h-11 rounded-xl border-slate-200 bg-white transition-all shadow-sm focus:border-blue-400",
            "dark:border-white/10 dark:bg-white/10 dark:text-white dark:placeholder:text-slate-600 dark:focus:border-blue-500"
          )}
        />
      </div>
    </div>
  )
}