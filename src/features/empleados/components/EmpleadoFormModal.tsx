import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { empleadosService } from "../services/empleadosService";
import {
  useEmpleadoForm,
  type EmpleadoFormType,
} from "../hooks/useEmpleadoForm";
import {
  User,
  X,
  Camera,
  Briefcase,
  Mail,
  Lock,
  MapPin,
  CreditCard,
  Users,
  Calendar,
} from "lucide-react";
import type { CreateEmpleadoDto, Empleado } from "@/types/empleado.types";
import { toast } from "sonner";
import {
  EMPLEADO_BANCOS,
  EMPLEADO_DISTRITOS,
  EMPLEADO_HORARIOS,
  EMPLEADO_NACIONALIDADES,
  getCargosByEmployeeType,
} from "../constants/empleados.constants";
import { SelectConOtro } from "src/features/empleados/components/SelectConOtro"
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { getAvatarUrl } from "@/lib/media";

interface EmpleadoFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  empleadoAEditar?: Empleado | null;
  onSaved?: (empleado: Empleado) => void;
  defaultEmployeeType?: EmpleadoFormType;
}

function InputGroup({
  label,
  icon,
  value,
  placeholder,
  type = "text",
  onChange,
}: {
  label: string;
  icon?: React.ReactNode;
  value: string;
  placeholder?: string;
  type?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="w-full">
      <Label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
        {label}
      </Label>
      <div className="relative mt-1">
        {icon && (
          <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </div>
        )}
        <Input
          value={value}
          onChange={(e) => onChange((e.target as HTMLInputElement).value)}
          placeholder={placeholder}
          type={type}
          className={`h-11 w-full rounded-xl border border-slate-200 bg-white text-sm text-slate-700 ${icon ? "pl-10" : "pl-4"}`}
        />
      </div>
    </div>
  );
}

export const EmpleadoFormModal: React.FC<EmpleadoFormModalProps> = ({
  isOpen,
  onClose,
  empleadoAEditar,
  onSaved,
  defaultEmployeeType = "normal",
}) => {
  const isEditing = Boolean(empleadoAEditar);
  const { role } = useLayoutSession();
  const isAdminUser = role === "admin";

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
  } = useEmpleadoForm(empleadoAEditar ?? null, defaultEmployeeType);

  const [currentStep, setCurrentStep] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cargosDisponibles = getCargosByEmployeeType(employeeType);

  const steps = useMemo(() => {
    const baseSteps = [
      { label: "Tipo", subtitle: "Tipo de empleado" },
      { label: "Personal", subtitle: "Datos básicos" },
      { label: "Ubicación", subtitle: "Dirección y banco" },
      { label: "Familia", subtitle: "Dependientes" },
    ];
    return employeeType === "practicante"
      ? [...baseSteps, { label: "Prácticas", subtitle: "Datos de la pasantía" }]
      : baseSteps;
  }, [employeeType]);

  const title = isEditing
    ? "Editar empleado"
    : defaultEmployeeType === "supervisor"
      ? "Crear nuevo supervisor"
      : "Crear nuevo empleado";
  const description = isEditing
    ? "Actualiza los datos del empleado y guarda los cambios."
    : "Ingresa la información requerida en los 4 pasos para crear el empleado.";

  const isLastStep = currentStep === steps.length - 1;

  const goNext = () => setCurrentStep((s) => Math.min(s + 1, steps.length - 1));
  const goBack = () => setCurrentStep((s) => Math.max(s - 1, 0));
  const selectEmployeeType = (type: EmpleadoFormType) => {
    setEmployeeType(type);
    setField("cargo", "");
  };

  const buildPayload = (): CreateEmpleadoDto => ({
    name: `${formValues.nombres} ${formValues.apellidos}`.trim(),
    type:
      employeeType === "admin"
        ? "Admin"
        : employeeType === "supervisor"
          ? "Supervisor"
          : employeeType === "practicante"
            ? "Practicante"
            : "Empleado",
    role: formValues.cargo || "",
    status: "Activo" as const,
    horario: formValues.horario || "",
    photo: formValues.photo || empleadoAEditar?.photo || "",
    usuarioRed: formValues.usuarioRed,
    email: formValues.email,
    telefono: formValues.telefono,
    // ── Identidad ──
    tipoDocumento: formValues.documentoTipo,
    dni: formValues.numeroDocumento,
    // ── Ubicación y banco ──
    direccion: formValues.direccion,
    nacionalidad: formValues.nacionalidad,
    distrito: formValues.distrito,
    banco: formValues.banco,
    cci: formValues.cci,
    // ── Practicante ──
    institucion: formValues.institucion,
    carrera: formValues.carrera,
    ciclo: formValues.ciclo,
    practicaInicio: formValues.practicaInicio,
    practicaFin: formValues.practicaFin,
    // ── Familia ──
    hijos: isPadreMadre ? formValues.hijos : [],
    // ── Credenciales y metadatos ──
    password: formValues.password || undefined,
    confirmPassword: formValues.confirmPassword || undefined,
    fechaIngreso: new Date().toISOString().slice(0, 10),
    origenRegistro: "admin" as const,
  });

  const handleFinalSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    // Validaciones
    if (
      !formValues.nombres.trim() ||
      !formValues.apellidos.trim() ||
      !formValues.usuarioRed.trim()
    ) {
      toast.error("Nombres, apellidos y usuario de red son obligatorios");
      return;
    }

    if (!isEditing && formValues.password !== formValues.confirmPassword) {
      toast.error("Las contraseñas no coinciden");
      return;
    }

    try {
      const payload = buildPayload();
      const saved =
        isEditing && empleadoAEditar
          ? await empleadosService.update(empleadoAEditar.id, payload)
          : await empleadosService.create(payload);

      toast.success(
        isEditing ? "Empleado actualizado" : "Empleado creado correctamente",
      );
      onClose();
      if (onSaved) onSaved(saved);
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Error al guardar el empleado",
      );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full sm:max-w-4xl max-h-[90vh] overflow-hidden p-0 bg-slate-50 border-none shadow-2xl rounded-3xl">
        <DialogTitle className="sr-only">{title}</DialogTitle>

        <form onSubmit={handleFinalSubmit} className="flex h-full flex-col">
          <div className="sticky top-0 z-30 bg-slate-50/95 border-b border-slate-200 px-6 py-4 backdrop-blur-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd]">
                  Formulario
                </p>
                <h3 className="mt-1 text-2xl font-black text-slate-900">
                  {title}
                </h3>
                <p className="mt-1 text-sm text-slate-500 max-w-2xl">
                  {description}
                </p>
              </div>
              <DialogClose asChild>
                <button
                  type="button"
                  className="rounded-full border border-slate-200 bg-white p-2 text-slate-700 shadow-sm hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </DialogClose>
            </div>

            <div className="mt-4 flex flex-row justify-between items-center w-full gap-4">
              {steps.map((step, idx) => (
                <button
                  key={step.label}
                  type="button"
                  onClick={() => setCurrentStep(idx)}
                  className={`flex-1 min-w-0 rounded-2xl border p-3 text-center transition ${idx === currentStep ? "border-[#004a99] bg-[#eff6ff] text-[#004a99]" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50"}`}
                >
                  <div className="text-sm font-black">{idx + 1}</div>
                  <div className="mt-1 text-[12px] font-bold whitespace-nowrap truncate">
                    {step.label}
                  </div>
                  <div className="mt-0 text-[10px] font-medium text-slate-400 whitespace-nowrap truncate">
                    {step.subtitle}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {currentStep === 0 && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <p className="text-sm font-black text-slate-800">
                    Tipo de empleado
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Selecciona la modalidad aplicable.
                  </p>
                  <div className="mt-4">
                    <div className={`grid grid-cols-1 gap-4 ${isAdminUser ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
                      <label
                        className={`cursor-pointer rounded-xl border p-4 text-center ${employeeType === "normal" ? "border-[#004a99] bg-[#eff6ff]" : "border-slate-200 bg-white"}`}
                      >
                        <input
                          className="sr-only"
                          type="radio"
                          checked={employeeType === "normal"}
                          onChange={() => selectEmployeeType("normal")}
                        />
                        <div className="font-black">Colaborador</div>
                        <div className="text-xs text-slate-500">
                          Contrato laboral
                        </div>
                      </label>

                      <label
                        className={`cursor-pointer rounded-xl border p-4 text-center ${employeeType === "practicante" ? "border-[#004a99] bg-[#eff6ff]" : "border-slate-200 bg-white"}`}
                      >
                        <input
                          className="sr-only"
                          type="radio"
                          checked={employeeType === "practicante"}
                          onChange={() => selectEmployeeType("practicante")}
                        />
                        <div className="font-black">Practicante</div>
                        <div className="text-xs text-slate-500">
                          Convenio formativo
                        </div>
                      </label>

                      <label
                        className={`cursor-pointer rounded-xl border p-4 text-center ${employeeType === "supervisor" ? "border-[#004a99] bg-[#eff6ff]" : "border-slate-200 bg-white"}`}
                      >
                        <input
                          className="sr-only"
                          type="radio"
                          checked={employeeType === "supervisor"}
                          onChange={() => selectEmployeeType("supervisor")}
                        />
                        <div className="font-black">Supervisor</div>
                        <div className="text-xs text-slate-500">
                          Creado por administrador
                        </div>
                      </label>

                      {isAdminUser && (
                        <label
                          className={`cursor-pointer rounded-xl border p-4 text-center ${employeeType === "admin" ? "border-[#004a99] bg-[#eff6ff]" : "border-slate-200 bg-white"}`}
                        >
                          <input
                            className="sr-only"
                            type="radio"
                            checked={employeeType === "admin"}
                            onChange={() => selectEmployeeType("admin")}
                          />
                          <div className="font-black">Administrador</div>
                          <div className="text-xs text-slate-500">
                            Acceso total al sistema
                          </div>
                        </label>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-col items-center gap-4">
                    <div className="relative inline-flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-slate-200 bg-white">
                      {formValues.photo ? (
                        <Image
                          src={getAvatarUrl(formValues.photo) || formValues.photo}
                          alt="Foto empleado"
                          width={112}
                          height={112}
                          unoptimized
                          className="h-full w-full rounded-full object-cover"
                        />
                      ) : (
                        <Camera className="h-8 w-8 text-slate-400" />
                      )}
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <Button
                        type="button"
                        className="h-10 rounded-full bg-[#004a99] text-white"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Subir foto
                      </Button>
                      <p className="text-xs text-slate-500 text-center">
                        Sube una foto y se guardará con los datos del empleado.
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (event) => {
                          const file = event.target.files?.[0];
                          if (file) {
                            try {
                              const formData = new FormData();
                              formData.append("file", file);
                              const res = await empleadosService.subirFotoPerfil(formData);
                              if (res?.url) {
                                setField("photo", res.url);
                                toast.success("Foto cargada correctamente");
                              } else {
                                const url = URL.createObjectURL(file);
                                setField("photo", url);
                              }
                            } catch {
                              const url = URL.createObjectURL(file);
                              setField("photo", url);
                            }
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputGroup
                      label="Nombres"
                      icon={<User className="w-4 h-4" />}
                      value={formValues.nombres}
                      onChange={(v) => setField("nombres", v)}
                      placeholder="Nombre"
                    />
                    <InputGroup
                      label="Apellidos"
                      icon={<User className="w-4 h-4" />}
                      value={formValues.apellidos}
                      onChange={(v) => setField("apellidos", v)}
                      placeholder="Apellidos"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputGroup
                      label="Usuario de red"
                      icon={<Mail className="w-4 h-4" />}
                      value={formValues.usuarioRed}
                      onChange={(v) => setField("usuarioRed", v)}
                      placeholder="usuario.red"
                    />
                    <InputGroup
                      label="Correo corporativo"
                      icon={<Mail className="w-4 h-4" />}
                      value={formValues.email}
                      onChange={(v) => setField("email", v)}
                      placeholder="correo@majo.pe"
                    />
                    <div className="w-full">
                      <Label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Cargo
                      </Label>
                      <Select
                        value={formValues.cargo || undefined}
                        onValueChange={(value) => setField("cargo", value)}
                      >
                        <SelectTrigger className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white text-left text-sm text-slate-700">
                          <SelectValue placeholder="Selecciona cargo" />
                        </SelectTrigger>
                        <SelectContent>
                          {cargosDisponibles.map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <InputGroup
                      label="Teléfono"
                      icon={<Briefcase className="w-4 h-4" />}
                      value={formValues.telefono}
                      onChange={(v) => setField("telefono", v)}
                      placeholder="999-999-999"
                    />
                    <div className="w-full">
                      <Label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Horario
                      </Label>
                      <Select
                        value={formValues.horario || undefined}
                        onValueChange={(value) => setField("horario", value)}
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border border-slate-200 bg-white text-sm text-slate-700 pl-10 text-left">
                          <SelectValue placeholder="Selecciona horario" />
                        </SelectTrigger>
                        <SelectContent>
                          {EMPLEADO_HORARIOS.map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputGroup
                      label="Contraseña"
                      icon={<Lock className="w-4 h-4" />}
                      type="password"
                      value={formValues.password}
                      onChange={(v) => setField("password", v)}
                      placeholder="••••••"
                    />
                    <InputGroup
                      label="Confirmar contraseña"
                      icon={<Lock className="w-4 h-4" />}
                      type="password"
                      value={formValues.confirmPassword}
                      onChange={(v) => setField("confirmPassword", v)}
                      placeholder="••••••"
                    />
                  </div>
                  {isEditing && (
                    <p className="text-xs text-slate-500">
                      Dejar en blanco para mantener la contraseña actual, o
                      actualízala directamente si deseas cambiarla.
                    </p>
                  )}
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputGroup
                  label="Dirección completa"
                  icon={<MapPin className="w-4 h-4" />}
                  value={formValues.direccion}
                  onChange={(v) => setField("direccion", v)}
                  placeholder="Calle, número, distrito..."
                />
                <div className="grid grid-cols-1 gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="w-full">
                      <SelectConOtro
                        label="Nacionalidad"
                        value={formValues.nacionalidad}
                        onChange={(v) => setField("nacionalidad", v)}
                        options={EMPLEADO_NACIONALIDADES}
                        placeholder="Selecciona nacionalidad"
                        otroPlaceholder="Escribe tu nacionalidad"
                      />
                    </div>
                    <div className="w-full">
                      <SelectConOtro
                        label="Distrito"
                        value={formValues.distrito}
                        onChange={(v) => setField("distrito", v)}
                        options={EMPLEADO_DISTRITOS}
                        placeholder="Selecciona distrito"
                        otroPlaceholder="Escribe tu distrito"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="w-full">
                      <Label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Banco
                      </Label>
                      <Select
                        value={formValues.banco || undefined}
                        onValueChange={(value) => setField("banco", value)}
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border border-slate-200 bg-white text-sm text-slate-700 pl-10 text-left">
                          <SelectValue placeholder="Selecciona banco" />
                        </SelectTrigger>
                        <SelectContent>
                          {EMPLEADO_BANCOS.map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <InputGroup
                      label="CCI"
                      icon={<CreditCard className="w-4 h-4" />}
                      value={formValues.cci}
                      onChange={(v) => setField("cci", v)}
                      placeholder="CCI"
                    />
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-black">Información familiar</p>
                      <p className="text-xs text-slate-500">
                        Indica si tiene dependientes.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsPadreMadre(!isPadreMadre)}
                      className={`inline-flex h-10 items-center justify-center rounded-full px-4 text-sm font-bold ${isPadreMadre ? "bg-[#004a99] text-white" : "bg-white text-slate-700 border border-slate-200"}`}
                    >
                      {isPadreMadre ? "Sí" : "No"}
                    </button>
                  </div>
                </div>
                {isPadreMadre && (
                  <div className="space-y-4">
                    {formValues.hijos.map((child) => (
                      <div
                        key={child.id}
                        className="grid grid-cols-1 md:grid-cols-3 gap-4"
                      >
                        <InputGroup
                          label="Nombre"
                          icon={<Users className="w-4 h-4" />}
                          value={child.nombre}
                          onChange={(v) => updateChild(child.id, "nombre", v)}
                        />
                        <InputGroup
                          label="Edad"
                          icon={<Calendar className="w-4 h-4" />}
                          value={child.edad}
                          onChange={(v) => updateChild(child.id, "edad", v)}
                        />
                        <InputGroup
                          label="DNI"
                          icon={<User className="w-4 h-4" />}
                          value={child.dni}
                          onChange={(v) => updateChild(child.id, "dni", v)}
                        />
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={addChild}
                      >
                        Agregar hijo
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={removeChild}
                      >
                        Quitar hijo
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {employeeType === "practicante" && currentStep === 4 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <InputGroup
                  label="Institución"
                  icon={<User className="w-4 h-4" />}
                  value={formValues.institucion}
                  onChange={(v) => setField("institucion", v)}
                />
                <InputGroup
                  label="Carrera"
                  icon={<Briefcase className="w-4 h-4" />}
                  value={formValues.carrera}
                  onChange={(v) => setField("carrera", v)}
                />
                <InputGroup
                  label="Inicio prácticas"
                  icon={<Calendar className="w-4 h-4" />}
                  type="date"
                  value={formValues.practicaInicio}
                  onChange={(v) => setField("practicaInicio", v)}
                />
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 bg-white px-6 py-4 flex items-center justify-between gap-4">
            <div>
              {currentStep > 0 && (
                <button
                  type="button"
                  onClick={goBack}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold mr-2"
                >
                  Atrás
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold"
              >
                Cancelar
              </button>
              {!isLastStep && (
                <button
                  type="button"
                  onClick={goNext}
                  className="rounded-full bg-[#004a99] px-6 py-2 text-sm font-black text-white"
                >
                  Siguiente
                </button>
              )}
              {isLastStep && (
                <Button
                  type="submit"
                  className="rounded-full bg-[#004a99] px-6 py-2 text-sm font-black text-white"
                >
                  {isEditing ? "Guardar Cambios" : "Registrar Empleado"}
                </Button>
              )}
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EmpleadoFormModal;
