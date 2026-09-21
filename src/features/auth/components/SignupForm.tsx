"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { BACKEND_URL } from "@/lib/config";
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
import { Switch } from "@/components/ui/switch";
import { Baby, Briefcase, CheckCircle2, MapPin, User } from "lucide-react";
import { useEmpleadoForm } from "@/features/empleados/hooks/useEmpleadoForm";
import { useFormularios } from "@/features/formularios/hooks/useFormularios";
import { empleadosService } from "@/features/empleados/services/empleadosService";
import { SelectConOtro } from "src/features/empleados/components/SelectConOtro";
import {
  EMAIL_RE,
  getDocRule,
  limpiarDocumento,
  limpiarTelefono,
  EMPLEADO_CARGOS_PRACTICANTE,
} from "@/features/empleados/constants/empleados.constants";
import { useHorarios } from "@/features/tiempos/hooks/useHorarios";
import type { EmpleadoFormType } from "@/features/empleados/hooks/useEmpleadoForm";

const abs = (u?: string | null): string | null =>
  !u ? null : /^https?:\/\//.test(u) ? u : `${BACKEND_URL}${u}`;

function generarUsuarioRed(nombres: string, apellidos: string): string {
  const palabras = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  const n = palabras(nombres);
  const a = palabras(apellidos);
  return [n[0], a[0]].filter(Boolean).join(".").toUpperCase();
}

// Etiqueta "humana" que corresponde a cada tarjeta del paso 0. Se usa
// únicamente para buscar el nombre real dentro del catálogo de roles
// (formularios.roles) que viene de la API — nunca se manda directo al backend.
const ETIQUETA_ROL: Record<EmpleadoFormType, string> = {
  normal: "Empleado",
  practicante: "Practicante",
  supervisor: "Supervisor",
  admin: "Administrador",
};

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [verificationCode, setVerificationCode] = useState("");
  const [notification, setNotification] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [institutoId, setInstitutoId] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const { data: formularios, isLoading: cargandoFormularios } =
    useFormularios();
  const { horarios, cargando: cargandoHorarios } = useHorarios();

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
  } = useEmpleadoForm(undefined, "normal");

  // 🔒 Usuario de red auto-generado
  useEffect(() => {
    setField(
      "usuarioRed",
      generarUsuarioRed(formValues.nombres, formValues.apellidos),
    );
  }, [formValues.nombres, formValues.apellidos]);

  const clearFieldError = (f: string) =>
    setFieldErrors((prev) => {
      if (!prev[f]) return prev;
      const n = { ...prev };
      delete n[f];
      return n;
    });

  const setF = <K extends keyof typeof formValues>(
    f: K,
    v: (typeof formValues)[K],
  ) => {
    setField(f, v);
    clearFieldError(f as string);
  };

  // ✅ Ahora acepta fechaNacimiento y urlDocumento (nuevos campos del hijo)
  const setH = (
    id: number,
    f:
      | "nombre"
      | "apellidos"
      | "tipoDocumento"
      | "fechaNacimiento"
      | "dni"
      | "urlDocumento",
    v: string | null,
  ) => {
    updateChild(id, f as any, v as any);
    clearFieldError(`h-${id}-${f}`);
  };

  const errCls = (f: string) =>
    fieldErrors[f] ? "border-red-500 dark:border-red-400" : "";

  const Err = ({ f }: { f: string }) =>
    fieldErrors[f] ? (
      <p className="mt-1 text-[10px] font-bold text-red-600 dark:text-red-400">
        {fieldErrors[f]}
      </p>
    ) : null;

  // ═══════════ CATÁLOGOS DESDE LA API (nada de constants) ═══════════

  const cargos = useMemo(() => {
    if (!formularios?.["tipo-empleado"]?.length) return [];
    return formularios["tipo-empleado"]
      .filter((c) => c.activo !== false)
      .map((c) => c.name);
  }, [formularios]);

  const opcionesCargo =
    employeeType === "practicante" ? EMPLEADO_CARGOS_PRACTICANTE : cargos;

  const nacionalidades = useMemo(() => {
    if (!formularios?.nacionalidad?.length) return [];
    return formularios.nacionalidad
      .filter((n) => n.activo !== false)
      .map((n) => n.name);
  }, [formularios]);

  const bancos = useMemo(() => {
    if (!formularios?.banco?.length) return [];
    return formularios.banco
      .filter((b) => b.activo !== false)
      .map((b) => b.name);
  }, [formularios]);

  const distritos = useMemo(() => {
    if (!formularios?.distrito?.length) return [];
    return formularios.distrito
      .filter((d) => d.activo !== false)
      .map((d) => d.name);
  }, [formularios]);

  const rolesCatalogo = useMemo(() => {
    if (!formularios?.roles?.length) return [];
    return formularios.roles.filter((r) => r.activo !== false);
  }, [formularios]);

  const resolverRol = (tipo: EmpleadoFormType): string => {
    const etiqueta = ETIQUETA_ROL[tipo];
    const enCatalogo = rolesCatalogo.find(
      (r) => r.name.toLowerCase() === etiqueta.toLowerCase(),
    );
    if (!enCatalogo) {
      console.warn(
        `No se encontró el rol "${etiqueta}" en el catálogo de roles. ` +
        `Se enviará el nombre tal cual; verifica que exista en la tabla "rol".`,
      );
    }
    return enCatalogo?.name ?? etiqueta;
  };

  const institutos = useMemo(() => {
    if (!formularios?.instituto?.length) return [];
    return formularios.instituto.filter((i) => i.activo !== false);
  }, [formularios]);

  const carreras = useMemo(() => {
    if (!formularios?.carrera?.length) return [];
    return formularios.carrera.filter((i) => i.activo !== false);
  }, [formularios]);

  const ciclos = useMemo(() => {
    if (!formularios?.ciclo?.length) return [];
    return formularios.ciclo.filter((c) => c.activo !== false);
  }, [formularios]);

  const docIdentidadOpciones = useMemo(() => {
    const items = formularios?.["doc-identidad"]?.filter((d) => d.activo !== false);
    if (items?.length) return items.map((d) => d.name);
    // Fallback mientras carga el catálogo
    return ["DNI", "Pasaporte", "Carnet de Extranjería"];
  }, [formularios]);

  const pasos = useMemo(() => {
    const base = [
      { label: "Tipo", subtitle: "Rol del empleado" },
      { label: "Personal", subtitle: "Datos básicos" },
      { label: "Ubicación", subtitle: "Domicilio y banco" },
    ];
    if (employeeType === "practicante")
      return [
        ...base,
        { label: "Prácticas", subtitle: "Información de pasantía" },
        { label: "Familia", subtitle: "Dependientes" },
      ];
    return [...base, { label: "Familia", subtitle: "Dependientes" }];
  }, [employeeType]);
  const isLastStep = currentStep === pasos.length - 1;
  const stepKey = pasos[currentStep]?.label;

  if (submitted) {
    return (
      <div
        className={cn(
          "mx-auto w-full max-w-4xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-2xl dark:border-white/10 dark:bg-slate-950",
          className,
        )}
      >
        <CheckCircle2 className="mx-auto h-16 w-16 text-[#16a34a]" />
        <h2 className="mt-4 text-2xl font-black text-slate-900 dark:text-white">
          ¡Solicitud enviada!
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Tu cuenta quedó pendiente de aprobación. Un administrador revisará tu
          registro y habilitará tu ingreso.
        </p>
        <Button
          className="mt-6 rounded-full bg-[#0056b3] px-6 py-2 text-sm font-black text-white"
          onClick={() => router.push("/login")}
        >
          Regresar al login
        </Button>
      </div>
    );
  }

  const validateStep = (stepIndex: number) => {
    const step = pasos[stepIndex]?.label;
    const errors: Record<string, string> = {};
    const req = (f: string, v: string, label: string) => {
      if (!v || !v.trim()) errors[f] = `Falta llenar ${label.toLowerCase()}`;
    };

    if (step === "Personal") {
      req("nombres", formValues.nombres, "Nombres");
      req("apellidos", formValues.apellidos, "Apellidos");
      req("fechaNacimiento", formValues.fechaNacimiento, "Fecha de nacimiento");
      req("password", formValues.password, "Contraseña");
      req("email", formValues.email, "Email");
      req("telefono", formValues.telefono, "Teléfono");
      req("numeroDocumento", formValues.numeroDocumento, "Número de documento");
      if (employeeType !== "practicante") {
        req("horario", formValues.horario, "Horario");
      }
      req("cargo", formValues.cargo, "Tipo de Empleado");
      if (formValues.email && !EMAIL_RE.test(formValues.email))
        errors.email = "Correo inválido (ej: nombre@gmail.com)";
      if (formValues.telefono && formValues.telefono.length !== 9)
        errors.telefono = "El teléfono debe tener 9 dígitos";
      if (formValues.numeroDocumento) {
        const rule = getDocRule(formValues.documentoTipo);
        if (
          formValues.documentoTipo === "DNI" &&
          formValues.numeroDocumento.length !== rule.max
        )
          errors.numeroDocumento = "DNI inválido: debe tener 8 dígitos";
        else if (
          formValues.documentoTipo !== "DNI" &&
          formValues.numeroDocumento.length < 6
        )
          errors.numeroDocumento = "Documento inválido";
      }
    }
    if (step === "Ubicación") {
      req("direccion", formValues.direccion, "Dirección");
      req("nacionalidad", formValues.nacionalidad, "Nacionalidad");
      req("distrito", formValues.distrito, "Distrito");
      req("banco", formValues.banco, "Banco");
      req("cci", formValues.cci, "CCI");
      if (formValues.cci && !/^\d{20}$/.test(formValues.cci))
        errors.cci = "El CCI debe tener 20 dígitos";
    }
    if (step === "Prácticas") {
      req("institucion", formValues.institucion, "Institución");
      req("carrera", formValues.carrera, "Carrera");
      req("ciclo", formValues.ciclo, "Ciclo");
      req("practicaFin", formValues.practicaFin, "Fecha de fin");
    }
    // Familia es OPCIONAL: solo valida si el switch está activo
    if (step === "Familia" && isPadreMadre) {
      for (const h of formValues.hijos) {
        if (!h.nombre.trim())
          errors[`h-${h.id}-nombre`] = "Falta llenar nombres";
        if (!h.apellidos.trim())
          errors[`h-${h.id}-apellidos`] = "Falta llenar apellidos";
        // ✅ Ahora valida fecha de nacimiento (ya no edad)
        if (!(h as any).fechaNacimiento)
          errors[`h-${h.id}-fechaNacimiento`] =
            "Falta llenar fecha de nacimiento";
        if (!h.dni.trim()) errors[`h-${h.id}-dni`] = "Falta llenar documento";
        else if (h.tipoDocumento === "DNI" && h.dni.length !== 8)
          errors[`h-${h.id}-dni`] = "El DNI debe tener 8 dígitos";
      }
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length) {
      // 🩺 DEBUG: muestra los campos que están bloqueando
      setNotification("Campos con error: " + Object.keys(errors).join(", "));
      return false;
    }
    setNotification(null);
    return true;
  };

  const validarEmailUnico = async (): Promise<boolean> => {
    if (!formValues.email || !EMAIL_RE.test(formValues.email)) {
      setFieldErrors((p) => ({
        ...p,
        email: formValues.email
          ? "Correo inválido (ej: nombre@gmail.com)"
          : "Falta llenar email",
      }));
      return false;
    }
    try {
      const res = await empleadosService.checkEmail(formValues.email);
      if (!res.disponible) {
        setFieldErrors((p) => ({
          ...p,
          email: "Este correo ya está registrado",
        }));
        setNotification("Este correo ya está registrado");
        return false;
      }
    } catch {
      /* sin backend no bloqueamos */
    }
    return true;
  };

  const goNext = async () => {
    if (!validateStep(currentStep)) return;
    if (currentStep === 1 && !(await validarEmailUnico())) return;
    setCurrentStep((c) => Math.min(c + 1, pasos.length - 1));
  };
  const goBack = () => setCurrentStep((c) => Math.max(c - 1, 0));

  // ✅ Inicialización del hijo con fechaNacimiento y urlDocumento (sin edad)
  const handleHijosToggle = (activo: boolean) => {
    setIsPadreMadre(activo);
    if (!activo)
      setField("hijos", [
        {
          id: Date.now(),
          nombre: "",
          apellidos: "",
          tipoDocumento: "DNI",
          fechaNacimiento: "",
          dni: "",
          urlDocumento: null,
        },
      ] as any);
  };

  // ✅ Sube la foto/PDF del hijo y guarda la URL en su estado
  const handleHijoFile = async (id: number, file?: File) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await empleadosService.subirDocumentoHijo(fd);
      const url = res?.data?.url ?? res?.url ?? null;
      updateChild(id, "urlDocumento" as any, url);
      clearFieldError(`h-${id}-urlDocumento`);
    } catch {
      setNotification("No se pudo subir el archivo del hijo");
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateStep(currentStep)) return;
    if (!verificationCode.trim()) {
      setNotification(
        "Ingresa el código de verificación para crear la cuenta.",
      );
      return;
    }
    setIsLoading(true);
    setNotification(null);
    try {
      await empleadosService.registrar({
        rol: resolverRol(employeeType),
        nombres: formValues.nombres,
        apellidos: formValues.apellidos,
        fechaNacimiento: formValues.fechaNacimiento,
        usuarioRed: formValues.usuarioRed,
        password: formValues.password,
        email: formValues.email,
        telefono: formValues.telefono,
        tipoDocumento: formValues.documentoTipo,
        numeroDocumento: formValues.numeroDocumento,
        horario: formValues.horario,
        cargo: formValues.cargo,
        direccion: formValues.direccion,
        nacionalidad: formValues.nacionalidad,
        distrito: formValues.distrito,
        banco: formValues.banco,
        cci: formValues.cci,
        numeroCuenta: formValues.numeroCuenta,
        photo: formValues.photo,
        institucion: formValues.institucion,
        carrera: formValues.carrera,
        ciclo: formValues.ciclo,
        practicaFin: formValues.practicaFin,
        hijos: isPadreMadre ? formValues.hijos : [],
        codigo: verificationCode.trim(),
      });
      setSubmitted(true);
    } catch (e: any) {
      setNotification(
        e?.response?.data?.message ||
        "No se pudo completar el registro. Verifica el código y tus datos.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const lbl =
    "text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200";
  const selCls =
    "mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white text-left dark:border-white/10 dark:bg-slate-900";

  const renderStepContent = () => {
    if (currentStep === 0) {
      return (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-950">
          <div className="mb-4 flex items-center gap-3">
            <User className="h-5 w-5 text-[#004a99]" />
            <div>
              <p className="font-black text-slate-900 dark:text-white">
                Rol del empleado
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Selecciona la modalidad que describe al nuevo empleado.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                t: "normal" as const,
                title: "Empleado",
                sub: "Contrato habitual",
              },
              {
                t: "practicante" as const,
                title: "Practicante",
                sub: "Convenio formativo",
              },
              {
                t: "supervisor" as const,
                title: "Supervisor",
                sub: "Rol con supervisión",
              },
            ].map((opt) => (
              <label
                key={opt.t}
                className={cn(
                  "cursor-pointer rounded-3xl border-2 p-5 transition-colors",
                  employeeType === opt.t
                    ? "!border-[#0056b3]"
                    : "border-slate-300 hover:!border-[#0056b3] dark:border-slate-600 dark:hover:!border-[#0056b3]",
                )}
              >
                <input
                  type="radio"
                  name="employeeType"
                  className="sr-only"
                  checked={employeeType === opt.t}
                  onChange={() => {
                    setEmployeeType(opt.t);
                    setF("cargo", "");
                  }}
                />
                <p className="font-bold text-slate-900 dark:text-slate-100">
                  {opt.title}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {opt.sub}
                </p>
              </label>
            ))}
          </div>
        </div>
      );
    }
    if (currentStep === 1) {
      return (
        <div className="space-y-6">
          {/* SECCIÓN 1: DATOS PERSONALES */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-3">
              <User className="h-5 w-5 text-[#004a99]" />
              <div>
                <p className="font-black text-slate-900 dark:text-white">
                  Datos personales
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Información básica del empleado.
                </p>
              </div>
            </div>
            <div className="mb-4 flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-slate-800">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900">
                {formValues.photo ? (
                  <img src={abs(formValues.photo) ?? formValues.photo} alt="Foto" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-400">
                    <User size={28} />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <Label className={lbl}>Foto de perfil</Label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const fd = new FormData();
                    fd.append("file", file);
                    try {
                      const res = await empleadosService.subirFotoPerfil(fd);
                      const url = res?.url ?? res?.data?.url ?? null;
                      if (url) setF("photo", url);
                    } catch {
                      setNotification("No se pudo subir la foto");
                    }
                  }}
                  className="mt-2 block w-full text-xs file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-[#0056b3] file:px-4 file:py-2 file:text-xs file:font-black file:uppercase file:text-white hover:file:bg-[#004494]"
                />
                <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                  Se guarda en el perfil del empleado.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <Label className={lbl}>Nombres</Label>
                <Input
                  value={formValues.nombres}
                  onChange={(e) => setF("nombres", e.target.value)}
                  placeholder="Juan"
                  className={cn("mt-2", errCls("nombres"))}
                />
                <Err f="nombres" />
              </div>
              <div>
                <Label className={lbl}>Apellidos</Label>
                <Input
                  value={formValues.apellidos}
                  onChange={(e) => setF("apellidos", e.target.value)}
                  placeholder="Pérez López"
                  className={cn("mt-2", errCls("apellidos"))}
                />
                <Err f="apellidos" />
              </div>
              <div>
                <Label className={lbl}>Fecha de nacimiento</Label>
                <Input
                  type="date"
                  value={formValues.fechaNacimiento}
                  onChange={(e) => setF("fechaNacimiento", e.target.value)}
                  className={cn("mt-2", errCls("fechaNacimiento"))}
                />
                <Err f="fechaNacimiento" />
              </div>
              <div>
                <Label className={lbl}>Email</Label>
                <Input
                  type="email"
                  value={formValues.email}
                  onChange={(e) => setF("email", e.target.value)}
                  onBlur={validarEmailUnico}
                  placeholder="nombre@gmail.com"
                  className={cn("mt-2", errCls("email"))}
                />
                <Err f="email" />
              </div>
              <div>
                <Label className={lbl}>Teléfono</Label>
                <Input
                  value={formValues.telefono}
                  onChange={(e) =>
                    setF("telefono", limpiarTelefono(e.target.value))
                  }
                  placeholder="999123456"
                  className={cn("mt-2", errCls("telefono"))}
                />
                <Err f="telefono" />
              </div>
              <div>
                <SelectConOtro
                  label="Nacionalidad"
                  value={formValues.nacionalidad}
                  onChange={(v) => setF("nacionalidad", v)}
                  options={nacionalidades}
                  placeholder="Selecciona nacionalidad"
                  otroPlaceholder="Escribe tu nacionalidad"
                />
                <Err f="nacionalidad" />
              </div>
              <div>
                <Label className={lbl}>Tipo de documento</Label>
                <Select
                  value={formValues.documentoTipo}
                  onValueChange={(v) => {
                    setF("documentoTipo", v);
                    setF(
                      "numeroDocumento",
                      limpiarDocumento(
                        formValues.numeroDocumento,
                        getDocRule(v),
                      ),
                    );
                  }}
                >
                  <SelectTrigger className={selCls}>
                    <SelectValue placeholder="DNI" />
                  </SelectTrigger>
                  <SelectContent>
                    {docIdentidadOpciones.map((opt) => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="lg:col-span-2">
                <Label className={lbl}>Nro. de documento</Label>
                <Input
                  value={formValues.numeroDocumento}
                  onChange={(e) =>
                    setF(
                      "numeroDocumento",
                      limpiarDocumento(
                        e.target.value,
                        getDocRule(formValues.documentoTipo),
                      ),
                    )
                  }
                  onBlur={() => {
                    const rule = getDocRule(formValues.documentoTipo);
                    if (
                      formValues.numeroDocumento &&
                      formValues.numeroDocumento.length !== rule.max
                    )
                      setFieldErrors((p) => ({
                        ...p,
                        numeroDocumento:
                          formValues.documentoTipo === "DNI"
                            ? "DNI inválido: debe tener 8 dígitos"
                            : "Documento inválido",
                      }));
                  }}
                  placeholder={getDocRule(formValues.documentoTipo).placeholder}
                  className={cn("mt-2", errCls("numeroDocumento"))}
                />
                <Err f="numeroDocumento" />
              </div>
            </div>
          </div>

          {/* SECCIÓN 2: REGISTRO EN LA EMPRESA */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-950">
            <div className="mb-4 flex items-center gap-3">
              <Briefcase className="h-5 w-5 text-[#004a99]" />
              <div>
                <p className="font-black text-slate-900 dark:text-white">
                  Registro en la empresa
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Credenciales y asignación laboral.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <Label className={lbl}>Usuario de Red</Label>
                <Input
                  value={formValues.usuarioRed}
                  disabled
                  placeholder="se genera automáticamente"
                  className="mt-2 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                />
                <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                  Se crea solo con tu primer nombre y apellido.
                </p>
              </div>
              <div>
                <Label className={lbl}>Contraseña</Label>
                <Input
                  type="password"
                  value={formValues.password}
                  onChange={(e) => setF("password", e.target.value)}
                  placeholder="••••••••"
                  className={cn("mt-2", errCls("password"))}
                />
                <Err f="password" />
              </div>
              {employeeType !== "practicante" ? (
                <div>
                  <Label className={lbl}>Horario</Label>
                  <Select
                    value={formValues.horario}
                    onValueChange={(v) => setF("horario", v)}
                  >
                    <SelectTrigger className={cn(selCls, errCls("horario"))}>
                      <SelectValue placeholder="Selecciona horario" />
                    </SelectTrigger>
                    <SelectContent>
                      {horarios
                        .filter((h) => h.estado === "activo")
                        .map((h) => (
                          <SelectItem key={h.id} value={h.nombre}>
                            {h.nombre}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <Err f="horario" />
                </div>
              ) : (
                <div>
                  <Label className={lbl}>Horario</Label>
                  <div className="mt-2 flex h-11 w-full items-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 text-sm font-bold text-slate-500 dark:border-white/10 dark:bg-slate-800 dark:text-slate-400">
                    No aplica · conteo por horas
                  </div>
                </div>
              )}
              <div className="w-full">
                <SelectConOtro
                  label="Tipo de Empleado"
                  value={formValues.cargo}
                  onChange={(v) => setField("cargo", v)}
                  options={opcionesCargo}
                  placeholder={
                    employeeType === "practicante"
                      ? "Selecciona puesto de práctica"
                      : "Selecciona tipo de empleado"
                  }
                  otroPlaceholder="Escribe el tipo de empleado"
                />
              </div>
            </div>
          </div>
        </div>
      );
    }
    if (stepKey === "Ubicación") {
      return (
        <div className="space-y-6">
          {/* SECCIÓN 1: UBICACIÓN */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-950">
            <div className="mb-4 flex items-center gap-3">
              <MapPin className="h-5 w-5 text-[#004a99]" />
              <div>
                <p className="font-black text-slate-900 dark:text-white">
                  Ubicación
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Domicilio del empleado.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="lg:col-span-2">
                <Label className={lbl}>Dirección</Label>
                <Input
                  value={formValues.direccion}
                  onChange={(e) => setF("direccion", e.target.value)}
                  placeholder="Av. Principal 123"
                  className={cn("mt-2", errCls("direccion"))}
                />
                <Err f="direccion" />
              </div>
              <div>
                <SelectConOtro
                  label="Distrito"
                  value={formValues.distrito}
                  onChange={(v) => setF("distrito", v)}
                  options={distritos}
                  placeholder="Selecciona distrito"
                  otroPlaceholder="Escribe tu distrito"
                />
                <Err f="distrito" />
              </div>
            </div>
          </div>

          {/* SECCIÓN 2: BANCO */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-950">
            <div className="mb-4 flex items-center gap-3">
              <Briefcase className="h-5 w-5 text-[#004a99]" />
              <div>
                <p className="font-black text-slate-900 dark:text-white">
                  Información bancaria
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Cuenta para depósito de sueldo.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <Label className={lbl}>Banco</Label>
                <Select
                  value={formValues.banco}
                  onValueChange={(v) => setF("banco", v)}
                >
                  <SelectTrigger className={cn(selCls, errCls("banco"))}>
                    <SelectValue placeholder="Selecciona banco" />
                  </SelectTrigger>
                  <SelectContent>
                    {bancos.map((b) => (
                      <SelectItem key={b} value={b}>
                        {b}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Err f="banco" />
              </div>
              <div>
                <Label className={lbl}>CCI</Label>
                <Input
                  value={formValues.cci}
                  onChange={(e) =>
                    setF("cci", e.target.value.replace(/\D/g, "").slice(0, 20))
                  }
                  placeholder="00000000000000000000"
                  className={cn("mt-2", errCls("cci"))}
                />
                <Err f="cci" />
              </div>
              <div className="lg:col-span-2">
                <Label className={lbl}>Número de cuenta</Label>
                <Input
                  value={formValues.numeroCuenta}
                  onChange={(e) => setF("numeroCuenta", e.target.value.replace(/\D/g, "").slice(0, 20))}
                  placeholder="Ej: 19400123456789"
                  className={cn("mt-2", errCls("numeroCuenta"))}
                />
                <Err f="numeroCuenta" />
              </div>
            </div>
          </div>
        </div>
      );
    }
    if (stepKey === "Prácticas") {
      return (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-950">
          <div className="mb-4 flex items-center gap-3">
            <Briefcase className="h-5 w-5 text-[#004a99]" />
            <div>
              <p className="font-black text-slate-900 dark:text-white">
                Prácticas
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Completa los datos de la pasantía.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <Label className={lbl}>Institución</Label>
              <Select
                value={institutoId}
                onValueChange={(v) => {
                  setInstitutoId(v);
                  const inst = institutos.find((i) => String(i.id) === v);
                  setF("institucion", inst?.name ?? "");
                  setF("carrera", "");
                }}
              >
                <SelectTrigger className={cn(selCls, errCls("institucion"))}>
                  <SelectValue placeholder="Selecciona institución" />
                </SelectTrigger>
                <SelectContent>
                  {institutos.map((i) => (
                    <SelectItem key={i.id} value={String(i.id)}>
                      {i.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Err f="institucion" />
            </div>
            <div>
              <Label className={lbl}>Carrera</Label>
              <Select
                value={formValues.carrera}
                onValueChange={(v) => setF("carrera", v)}
                disabled={!institutoId}
              >
                <SelectTrigger className={cn(selCls, errCls("carrera"))}>
                  <SelectValue
                    placeholder={
                      !institutoId
                        ? "Selecciona institución primero"
                        : "Selecciona carrera"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {carreras.map((c) => (
                    <SelectItem key={c.id} value={c.name}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Err f="carrera" />
            </div>
            <div>
              <Label className={lbl}>Ciclo</Label>
              <Select
                value={formValues.ciclo}
                onValueChange={(v) => setF("ciclo", v)}
              >
                <SelectTrigger className={cn(selCls, errCls("ciclo"))}>
                  <SelectValue placeholder="Selecciona ciclo" />
                </SelectTrigger>
                <SelectContent>
                  {ciclos.map((c) => (
                    <SelectItem key={c.id} value={c.name}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Err f="ciclo" />
            </div>
            <div>
              <Label className={lbl}>Fecha de inicio</Label>
              <div className="mt-2 flex h-11 w-full items-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 text-sm font-bold text-slate-500 dark:border-white/10 dark:bg-slate-800 dark:text-slate-400">
                Se captura automáticamente al crear
              </div>
            </div>
            <div className="lg:col-span-2">
              <Label className={lbl}>Fecha de fin del convenio</Label>
              <Input
                type="date"
                value={formValues.practicaFin}
                onChange={(e) => setF("practicaFin", e.target.value)}
                className={cn("mt-2", errCls("practicaFin"))}
              />
              <Err f="practicaFin" />
            </div>
          </div>
        </div>
      );
    }
    if (stepKey === "Familia") {
      return (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-950">
          <div className="mb-4 flex items-center gap-3">
            <Baby className="h-5 w-5 text-[#004a99]" />
            <div>
              <p className="font-black text-slate-900 dark:text-white">
                Información familiar
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Opcional: indica si el empleado tiene dependientes.
              </p>
            </div>
          </div>
          <div
            onClick={() => handleHijosToggle(!isPadreMadre)}
            className="flex cursor-pointer select-none items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4 transition hover:border-slate-300 dark:border-white/10 dark:bg-slate-900 dark:hover:border-white/20"
          >
            <div>
              <p className="font-bold text-slate-900 dark:text-white">
                ¿Tiene hijos a cargo?
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Activa para registrar dependientes adicionales.
              </p>
            </div>
            <div onClick={(e) => e.stopPropagation()}>
              <Switch
                checked={isPadreMadre}
                onCheckedChange={(c) => handleHijosToggle(Boolean(c))}
              />
            </div>
          </div>
          {isPadreMadre && (
            <div className="mt-6 space-y-6 rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-white/10 dark:bg-slate-900">
              {formValues.hijos.map((hijo, index) => (
                <div
                  key={hijo.id}
                  className="grid grid-cols-1 gap-4 rounded-3xl bg-white p-4 shadow-sm dark:bg-slate-950"
                >
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-bold text-slate-900 dark:text-white">
                      Hijo/a #{index + 1}
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      className="text-sm text-slate-600 hover:text-[#dc2626] dark:text-slate-300 dark:hover:text-[#f87171]"
                      onClick={removeChild}
                    >
                      Eliminar
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <Label className={lbl}>Nombres</Label>
                      <Input
                        value={hijo.nombre}
                        onChange={(e) =>
                          setH(hijo.id, "nombre", e.target.value)
                        }
                        placeholder="María Fernanda"
                        className={cn("mt-2", errCls(`h-${hijo.id}-nombre`))}
                      />
                      <Err f={`h-${hijo.id}-nombre`} />
                    </div>
                    <div>
                      <Label className={lbl}>Apellidos</Label>
                      <Input
                        value={hijo.apellidos}
                        onChange={(e) =>
                          setH(hijo.id, "apellidos", e.target.value)
                        }
                        placeholder="Huaita Quispe"
                        className={cn("mt-2", errCls(`h-${hijo.id}-apellidos`))}
                      />
                      <Err f={`h-${hijo.id}-apellidos`} />
                    </div>
                    {/* ✅ FECHA DE NACIMIENTO (input calendario, reemplaza a EDAD) */}
                    <div>
                      <Label className={lbl}>Fecha de nacimiento</Label>
                      <Input
                        type="date"
                        value={(hijo as any).fechaNacimiento ?? ""}
                        max={new Date().toISOString().slice(0, 10)}
                        onChange={(e) =>
                          setH(hijo.id, "fechaNacimiento", e.target.value)
                        }
                        className={cn(
                          "mt-2",
                          errCls(`h-${hijo.id}-fechaNacimiento`),
                        )}
                      />
                      <Err f={`h-${hijo.id}-fechaNacimiento`} />
                    </div>
                    <div>
                      <Label className={lbl}>Tipo de documento</Label>
                      <Select
                        value={hijo.tipoDocumento}
                        onValueChange={(v) => setH(hijo.id, "tipoDocumento", v)}
                      >
                        <SelectTrigger className={selCls}>
                          <SelectValue placeholder="DNI" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="DNI">DNI</SelectItem>
                          <SelectItem value="Pasaporte">Pasaporte</SelectItem>
                          <SelectItem value="Carnet de Extranjería">
                            Carnet de Extranjería
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="md:col-span-2">
                      <Label className={lbl}>Nro. de documento</Label>
                      <Input
                        value={hijo.dni}
                        onChange={(e) =>
                          setH(
                            hijo.id,
                            "dni",
                            limpiarDocumento(
                              e.target.value,
                              getDocRule(hijo.tipoDocumento),
                            ),
                          )
                        }
                        placeholder={getDocRule(hijo.tipoDocumento).placeholder}
                        className={cn("mt-2", errCls(`h-${hijo.id}-dni`))}
                      />
                      <Err f={`h-${hijo.id}-dni`} />
                    </div>
                    {/* ✅ FOTO / PDF DEL HIJO (imagen o PDF) */}
                    <div className="md:col-span-2">
                      <Label className={lbl}>
                        Foto / documento del hijo (imagen o PDF)
                      </Label>
                      <Input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,application/pdf"
                        onChange={(e) =>
                          handleHijoFile(hijo.id, e.target.files?.[0])
                        }
                        className="mt-2 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-[#0056b3] file:px-4 file:py-2 file:text-xs file:font-black file:uppercase file:text-white hover:file:bg-[#004494]"
                      />
                      {(hijo as any).urlDocumento && (
                        <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-slate-800">
                          {String((hijo as any).urlDocumento)
                            .toLowerCase()
                            .endsWith(".pdf") ? (
                            <span className="text-xs font-bold text-[#0056b3] dark:text-blue-400">
                              📄 PDF cargado
                            </span>
                          ) : (
                            <img
                              src={(hijo as any).urlDocumento}
                              alt="hijo"
                              className="h-10 w-10 rounded-lg object-cover"
                            />
                          )}
                          <span className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                            {(hijo as any).urlDocumento}
                          </span>
                          <button
                            type="button"
                            onClick={() => setH(hijo.id, "urlDocumento", null)}
                            className="ml-auto text-[10px] font-black uppercase text-red-600 hover:text-red-500 dark:text-red-400"
                          >
                            Quitar
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={addChild}
              >
                + Agregar otro dependiente
              </Button>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "mx-auto w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-600 dark:bg-slate-900",
        className,
      )}
      {...props}
    >
      <div className="sticky top-0 z-20 border-b border-slate-200 bg-slate-50/95 px-6 py-5 backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95">
        <div className="space-y-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd] dark:text-[#5C9DFF]">
              Registro
            </p>
            <h2 className="mt-2 text-3xl font-black text-slate-900 dark:text-white">
              Agregar empleado
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Completa los pasos para crear al empleado en el sistema.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            {pasos.map((step, index) => (
              <button
                key={step.label}
                type="button"
                disabled={index > currentStep}
                onClick={() => {
                  if (index < currentStep) setCurrentStep(index);
                }}
                className={cn(
                  "flex min-w-0 flex-col rounded-2xl border p-3 text-left transition",
                  index === currentStep
                    ? "border-[#0056b3] bg-[#0056b3]/10 text-[#0056b3] dark:border-[#3b82f6] dark:bg-[#3b82f6]/15 dark:text-blue-300"
                    : "border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
                  index < currentStep &&
                  "hover:border-slate-300 hover:bg-slate-50 dark:hover:border-slate-500 dark:hover:bg-slate-800",
                  index > currentStep && "cursor-not-allowed opacity-50",
                )}
              >
                <span className="text-sm font-black">{index + 1}</span>
                <span className="mt-1 truncate text-[12px] font-bold">
                  {step.label}
                </span>
                <span className="mt-1 truncate text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  {step.subtitle}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex-1 space-y-8 overflow-y-auto p-6">
        {renderStepContent()}
        {isLastStep && (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-slate-900">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-black text-slate-900 dark:text-white">
                  Código de verificación
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Introduce el código diario que compartió el administrador para
                  crear la cuenta.
                </p>
              </div>
              <Input
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                placeholder="MAJO-040726"
                className="h-12 w-full rounded-xl border-slate-200 bg-white text-sm text-slate-900 dark:border-white/10 dark:bg-slate-950 dark:text-white sm:w-auto"
              />
            </div>
          </div>
        )}
        {notification && (
          <div className="rounded-2xl border-2 border-red-500 bg-red-50 p-4 text-sm font-bold text-red-700 dark:border-red-400 dark:bg-red-600 dark:text-white">
            {notification}
          </div>
        )}
      </div>
      <div className="border-t border-slate-200 bg-white px-6 py-4 dark:border-white/10 dark:bg-slate-950/95">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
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
          {!isLastStep ? (
            <button
              type="button"
              onClick={goNext}
              className="rounded-full bg-[#0056b3] px-6 py-2 text-sm font-black text-white shadow-xl hover:bg-[#004494]"
            >
              Siguiente
            </button>
          ) : (
            <Button
              type="submit"
              disabled={isLoading}
              className="rounded-full bg-[#0056b3] px-6 py-2 text-sm font-black text-white shadow-xl hover:bg-[#004494]"
            >
              {isLoading ? "Registrando..." : "Completar registro"}
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
