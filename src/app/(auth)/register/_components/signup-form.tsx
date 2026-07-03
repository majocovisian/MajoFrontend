"use client"

import React, { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { AtSign, Baby, Briefcase, Building2, Calendar, CreditCard, FileText, Globe, MapPin, Mail, Phone, User } from "lucide-react"
import { useEmpleadoForm } from "@/features/empleados/hooks/useEmpleadoForm"
import { empleadosService } from "@/features/empleados/services/empleadosService"
import {
  EMPLEADO_AREAS,
  EMPLEADO_BANCOS,
  EMPLEADO_CIUDADES,
  EMPLEADO_HORARIOS,
  EMPLEADO_PAISES,
  getCargosByEmployeeType,
} from "@/features/empleados/constants/empleados.constants"

export function SignupForm({ className, ...props }: React.ComponentProps<"form">) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [verificationCode, setVerificationCode] = useState("")
  const [notification, setNotification] = useState<string | null>(null)

  const {
    employeeType,
    setEmployeeType,
    formValues,
    setField,
    isPadreMadre,
    setIsPadreMadre,
    addChild,
    removeChild,
    updateChild,
  } = useEmpleadoForm(undefined, "normal")

  const registrationCode = useMemo(() => empleadosService.getMockRegistrationCode().codigo, [])

  const pasos = useMemo(() => {
    const base = [
      { label: "Tipo", subtitle: "Tipo de empleado" },
      { label: "Personal", subtitle: "Datos básicos" },
      { label: "Ubicación", subtitle: "Domicilio y banco" },
    ]

    if (employeeType === "practicante") {
      return [
        ...base,
        { label: "Prácticas", subtitle: "Información de pasantía" },
        { label: "Familia", subtitle: "Dependientes" },
      ]
    }

    return [...base, { label: "Familia", subtitle: "Dependientes" }]
  }, [employeeType])

  const cargos = useMemo(() => getCargosByEmployeeType(employeeType), [employeeType])
  const isLastStep = currentStep === pasos.length - 1
  const stepKey = pasos[currentStep]?.label

  const validateStep = (stepIndex: number) => {
    const step = pasos[stepIndex]?.label

    if (step === "Tipo") {
      if (!employeeType) {
        setNotification("Selecciona el tipo de empleado antes de continuar.")
        return false
      }
    }

    if (step === "Personal") {
      const requiredFields = [
        { value: formValues.nombres, label: "Nombres" },
        { value: formValues.apellidos, label: "Apellidos" },
        { value: formValues.usuarioRed, label: "Usuario de Red" },
        { value: formValues.password, label: "Contraseña" },
        { value: formValues.email, label: "Email" },
        { value: formValues.telefono, label: "Teléfono" },
        { value: formValues.documentoTipo, label: "Tipo de documento" },
        { value: formValues.numeroDocumento, label: "Número de documento" },
        { value: formValues.horario, label: "Horario" },
        { value: formValues.cargo, label: "Cargo" },
        { value: formValues.area, label: "Área" },
      ]

      const missing = requiredFields.find((field) => !field.value)
      if (missing) {
        setNotification(`${missing.label} es obligatorio para continuar.`)
        return false
      }
    }

    if (step === "Ubicación") {
      const requiredFields = [
        { value: formValues.direccion, label: "Dirección" },
        { value: formValues.pais, label: "País" },
        { value: formValues.ciudad, label: "Ciudad" },
        { value: formValues.banco, label: "Banco" },
        { value: formValues.cci, label: "CCI" },
      ]

      const missing = requiredFields.find((field) => !field.value)
      if (missing) {
        setNotification(`${missing.label} es obligatorio para continuar.`)
        return false
      }
    }

    if (step === "Prácticas") {
      const requiredFields = [
        { value: formValues.institucion, label: "Institución" },
        { value: formValues.carrera, label: "Carrera" },
        { value: formValues.practicaInicio, label: "Fecha de inicio" },
      ]

      const missing = requiredFields.find((field) => !field.value)
      if (missing) {
        setNotification(`${missing.label} es obligatorio para continuar.`)
        return false
      }
    }

    if (step === "Familia" && isPadreMadre) {
      const invalidChild = formValues.hijos.find((hijo) => !hijo.nombre || !hijo.edad || !hijo.dni)
      if (invalidChild) {
        setNotification("Completa los datos del dependiente o desactiva la opción si no aplica.")
        return false
      }
    }

    setNotification(null)
    return true
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!formValues.nombres || !formValues.usuarioRed || !formValues.password) {
      window.alert("Completa Nombres, Usuario de Red y Contraseña antes de continuar.")
      return
    }

    if (!verificationCode.trim()) {
      window.alert("Ingresa el código de verificación para crear la cuenta.")
      return
    }

    setIsLoading(true)
    window.localStorage.setItem("registroEmpleado", JSON.stringify(formValues))

    if (verificationCode.trim() !== registrationCode) {
      setNotification("Código de verificación incorrecto. Verifica y vuelve a intentarlo.")
      setIsLoading(false)
      return
    }

    setNotification("Espere a que un administrador o supervisor acepte la creación de la cuenta.")
    setTimeout(() => {
      setIsLoading(false)
      router.push("/login")
    }, 1600)
  }

  const goNext = () => {
    if (!validateStep(currentStep)) {
      return
    }
    setCurrentStep((current) => Math.min(current + 1, pasos.length - 1))
  }

  const goBack = () => {
    setCurrentStep((current) => Math.max(current - 1, 0))
  }

  const renderStepContent = () => {
    if (currentStep === 0) {
      return (
        <div className="space-y-7">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-950">
            <div className="flex items-center gap-3 mb-4">
              <User className="w-5 h-5 text-[#004a99]" />
              <div>
                <p className="font-black text-slate-900 dark:text-white">Tipo de empleado</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Selecciona la modalidad que describe al nuevo empleado.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <label className={cn(
                "cursor-pointer rounded-3xl border p-5 transition",
                employeeType === "normal"
                  ? "border-[#004a99] bg-[#eff6ff]"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-slate-900"
              )}>
                <input
                  type="radio"
                  name="employeeType"
                  className="sr-only"
                  checked={employeeType === "normal"}
                  onChange={() => setEmployeeType("normal")}
                />
                <p className="font-bold text-slate-900 dark:text-white">Empleado</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Contrato habitual</p>
              </label>

              <label className={cn(
                "cursor-pointer rounded-3xl border p-5 transition",
                employeeType === "practicante"
                  ? "border-[#004a99] bg-[#eff6ff]"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-slate-900"
              )}>
                <input
                  type="radio"
                  name="employeeType"
                  className="sr-only"
                  checked={employeeType === "practicante"}
                  onChange={() => setEmployeeType("practicante")}
                />
                <p className="font-bold text-slate-900 dark:text-white">Practicante</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Convenio formativo</p>
              </label>

              <label className={cn(
                "cursor-pointer rounded-3xl border p-5 transition",
                employeeType === "supervisor"
                  ? "border-[#004a99] bg-[#eff6ff]"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-slate-900"
              )}>
                <input
                  type="radio"
                  name="employeeType"
                  className="sr-only"
                  checked={employeeType === "supervisor"}
                  onChange={() => setEmployeeType("supervisor")}
                />
                <p className="font-bold text-slate-900 dark:text-white">Supervisor</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Rol con supervisión</p>
              </label>
            </div>
          </div>
        </div>
      )
    }

    if (currentStep === 1) {
      return (
        <div className="space-y-7">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-950">
            <div className="flex items-center gap-3 mb-4">
              <User className="w-5 h-5 text-[#004a99]" />
              <div>
                <p className="font-black text-slate-900 dark:text-white">Información personal</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Completa los datos básicos del empleado.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Nombres</Label>
                <Input
                  value={formValues.nombres}
                  onChange={(event) => setField("nombres", event.target.value)}
                  placeholder="Juan"
                  className="mt-2"
                />
              </div>

              <div>
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Apellidos</Label>
                <Input
                  value={formValues.apellidos}
                  onChange={(event) => setField("apellidos", event.target.value)}
                  placeholder="Pérez López"
                  className="mt-2"
                />
              </div>

              <div>
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Usuario de Red</Label>
                <Input
                  value={formValues.usuarioRed}
                  onChange={(event) => setField("usuarioRed", event.target.value)}
                  placeholder="juan.perez"
                  className="mt-2"
                />
              </div>

              <div>
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Contraseña</Label>
                <Input
                  type="password"
                  value={formValues.password}
                  onChange={(event) => setField("password", event.target.value)}
                  placeholder="••••••••"
                  className="mt-2"
                />
              </div>

              <div>
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Email</Label>
                <Input
                  type="email"
                  value={formValues.email}
                  onChange={(event) => setField("email", event.target.value)}
                  placeholder="correo@empresa.com"
                  className="mt-2"
                />
              </div>

              <div>
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Teléfono</Label>
                <Input
                  value={formValues.telefono}
                  onChange={(event) => setField("telefono", event.target.value)}
                  placeholder="999 123 456"
                  className="mt-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div>
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Tipo de documento</Label>
                <Select value={formValues.documentoTipo} onValueChange={(value) => setField("documentoTipo", value)}>
                  <SelectTrigger className="mt-2 h-11 rounded-xl border border-slate-200 bg-white text-left">
                    <SelectValue placeholder="DNI" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DNI">DNI</SelectItem>
                    <SelectItem value="CE">Carnet de Extranjería</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Nro. de documento</Label>
                <Input
                  value={formValues.numeroDocumento}
                  onChange={(event) => setField("numeroDocumento", event.target.value)}
                  placeholder="72345678"
                  className="mt-2"
                />
              </div>

              <div>
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Horario</Label>
                <Select value={formValues.horario} onValueChange={(value) => setField("horario", value)}>
                  <SelectTrigger className="mt-2 h-11 rounded-xl border border-slate-200 bg-white text-left">
                    <SelectValue placeholder="Selecciona horario" />
                  </SelectTrigger>
                  <SelectContent>
                    {EMPLEADO_HORARIOS.map((horario) => (
                      <SelectItem key={horario} value={horario}>{horario}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Cargo</Label>
                <Select value={formValues.cargo} onValueChange={(value) => setField("cargo", value)}>
                  <SelectTrigger className="mt-2 h-11 rounded-xl border border-slate-200 bg-white text-left">
                    <SelectValue placeholder="Selecciona cargo" />
                  </SelectTrigger>
                  <SelectContent>
                    {cargos.map((cargo) => (
                      <SelectItem key={cargo} value={cargo}>{cargo}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Área</Label>
                <Select value={formValues.area} onValueChange={(value) => setField("area", value)}>
                  <SelectTrigger className="mt-2 h-11 rounded-xl border border-slate-200 bg-white text-left">
                    <SelectValue placeholder="Selecciona área" />
                  </SelectTrigger>
                  <SelectContent>
                    {EMPLEADO_AREAS.map((area) => (
                      <SelectItem key={area} value={area}>{area}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      )
    }

    if (stepKey === "Ubicación") {
      return (
        <div className="space-y-7">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-950">
            <div className="flex items-center gap-3 mb-4">
              <MapPin className="w-5 h-5 text-[#004a99]" />
              <div>
                <p className="font-black text-slate-900 dark:text-white">Ubicación y bancos</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Configura el domicilio y la cuenta bancaria del empleado.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Dirección</Label>
                <Input
                  value={formValues.direccion}
                  onChange={(event) => setField("direccion", event.target.value)}
                  placeholder="Av. Principal 123, Oficina 5"
                  className="mt-2"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div>
                  <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">País</Label>
                  <Select value={formValues.pais} onValueChange={(value) => setField("pais", value)}>
                    <SelectTrigger className="mt-2 h-11 rounded-xl border border-slate-200 bg-white text-left">
                      <SelectValue placeholder="Selecciona país" />
                    </SelectTrigger>
                    <SelectContent>
                      {EMPLEADO_PAISES.map((pais) => (
                        <SelectItem key={pais} value={pais}>{pais}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Ciudad</Label>
                  <Select value={formValues.ciudad} onValueChange={(value) => setField("ciudad", value)}>
                    <SelectTrigger className="mt-2 h-11 rounded-xl border border-slate-200 bg-white text-left">
                      <SelectValue placeholder="Selecciona ciudad" />
                    </SelectTrigger>
                    <SelectContent>
                      {EMPLEADO_CIUDADES.map((ciudad) => (
                        <SelectItem key={ciudad} value={ciudad}>{ciudad}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div>
                  <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Banco</Label>
                  <Select value={formValues.banco} onValueChange={(value) => setField("banco", value)}>
                    <SelectTrigger className="mt-2 h-11 rounded-xl border border-slate-200 bg-white text-left">
                      <SelectValue placeholder="Selecciona banco" />
                    </SelectTrigger>
                    <SelectContent>
                      {EMPLEADO_BANCOS.map((banco) => (
                        <SelectItem key={banco} value={banco}>{banco}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">CCI</Label>
                  <Input
                    value={formValues.cci}
                    onChange={(event) => setField("cci", event.target.value)}
                    placeholder="00000000000000000000"
                    className="mt-2"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    }

    if (stepKey === "Familia") {
      return (
        <div className="space-y-7">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-950">
            <div className="flex items-center gap-3 mb-4">
              <Baby className="w-5 h-5 text-[#004a99]" />
              <div>
                <p className="font-black text-slate-900 dark:text-white">Información familiar</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Indica si el empleado tiene dependientes.</p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-slate-900">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">¿Tiene hijos a cargo?</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Activa para registrar dependientes adicionales.</p>
              </div>
              <Switch checked={isPadreMadre} onCheckedChange={(checked) => setIsPadreMadre(Boolean(checked))} />
            </div>

            {isPadreMadre && (
              <div className="space-y-6 rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-white/10 dark:bg-slate-900">
                {formValues.hijos.map((hijo, index) => (
                  <div key={hijo.id} className="grid grid-cols-1 gap-4 rounded-3xl bg-white p-4 shadow-sm dark:bg-slate-950">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-bold text-slate-900 dark:text-white">Hijo/a #{index + 1}</p>
                      <Button type="button" variant="ghost" className="text-sm text-slate-500" onClick={removeChild}>
                        Eliminar
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      <div>
                        <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Nombre</Label>
                        <Input
                          value={hijo.nombre}
                          onChange={(event) => updateChild(hijo.id, "nombre", event.target.value)}
                          placeholder="María"
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Edad</Label>
                        <Input
                          value={hijo.edad}
                          onChange={(event) => updateChild(hijo.id, "edad", event.target.value)}
                          placeholder="7"
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">DNI</Label>
                        <Input
                          value={hijo.dni}
                          onChange={(event) => updateChild(hijo.id, "dni", event.target.value)}
                          placeholder="12345678"
                          className="mt-2"
                        />
                      </div>
                    </div>
                  </div>
                ))}
                <Button type="button" variant="outline" className="w-full" onClick={addChild}>
                  + Agregar otro dependiente
                </Button>
              </div>
            )}
          </div>
        </div>
      )
    }

    if (stepKey === "Prácticas") {
      return (
        <div className="space-y-7">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-950">
          <div className="flex items-center gap-3 mb-4">
            <Briefcase className="w-5 h-5 text-[#004a99]" />
            <div>
              <p className="font-black text-slate-900 dark:text-white">Prácticas</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Completa los datos de la pasantía.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Institución</Label>
              <Input
                value={formValues.institucion}
                onChange={(event) => setField("institucion", event.target.value)}
                placeholder="Universidad"
                className="mt-2"
              />
            </div>
            <div>
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Carrera</Label>
              <Input
                value={formValues.carrera}
                onChange={(event) => setField("carrera", event.target.value)}
                placeholder="Ingeniería de Sistemas"
                className="mt-2"
              />
            </div>
            <div className="lg:col-span-2">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Fecha de inicio</Label>
              <Input
                type="date"
                value={formValues.practicaInicio}
                onChange={(event) => setField("practicaInicio", event.target.value)}
                className="mt-2"
              />
            </div>
          </div>
        </div>
      </div>
    )
  }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn("mx-auto w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-950 shadow-2xl", className)}
      {...props}
    >
      <div className="sticky top-0 z-20 border-b border-slate-200 bg-slate-50/95 px-6 py-5 backdrop-blur-sm dark:border-white/10 dark:bg-slate-950/95">
        <div className="space-y-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd]">Registro</p>
            <h2 className="mt-2 text-3xl font-black text-slate-900 dark:text-white">Agregar empleado</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">Completa los pasos para crear al empleado en el sistema.</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            {pasos.map((step, index) => (
              <button
                key={step.label}
                type="button"
                disabled={index > currentStep + 1}
                onClick={() => index <= currentStep + 1 && setCurrentStep(index)}
                className={cn(
                  "flex min-w-0 flex-col rounded-2xl border p-3 text-left transition",
                  index === currentStep
                    ? "border-[#004a99] bg-[#eff6ff] text-[#004a99]"
                    : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-500 dark:hover:bg-slate-800",
                  index > currentStep + 1 && "cursor-not-allowed opacity-50"
                )}
              >
                <span className="text-sm font-black">{index + 1}</span>
                <span className="mt-1 text-[12px] font-bold truncate">{step.label}</span>
                <span className="mt-1 text-[10px] font-medium text-slate-400 truncate">{step.subtitle}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        {renderStepContent()}

        {isLastStep && (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-slate-900">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-black text-slate-900 dark:text-white">Código de verificación</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Introduce el código diario que compartió el administrador para crear la cuenta.</p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:flex-row sm:w-auto">
                <Input
                  value={verificationCode}
                  onChange={(event) => setVerificationCode(event.target.value)}
                  placeholder="MAJO-040726"
                  className="h-12 w-full rounded-xl border-slate-200 bg-white text-sm text-slate-900 dark:border-white/10 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
            {notification && (
              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900 dark:border-emerald-700/50 dark:bg-emerald-950/30 dark:text-emerald-300">
                {notification}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-slate-200 bg-white px-6 py-4 dark:border-white/10 dark:bg-slate-950/95">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            {currentStep > 0 && (
              <button
                type="button"
                onClick={goBack}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300"
              >
                Atrás
              </button>
            )}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {!isLastStep ? (
              <button
                type="button"
                onClick={goNext}
                className="rounded-full bg-[#0056b3] px-6 py-2 text-sm font-black text-white shadow-xl hover:bg-[#004494]"
              >
                Siguiente
              </button>
            ) : (
              <Button type="submit" disabled={isLoading} className="rounded-full bg-[#0056b3] px-6 py-2 text-sm font-black text-white shadow-xl hover:bg-[#004494]">
                {isLoading ? "Registrando..." : "Completar registro"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </form>
  )
}
