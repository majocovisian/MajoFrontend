// src/features/perfil/components/PerfilContainer.tsx
"use client";
import * as React from "react";
import { usePerfil } from "../hooks/usePerfil";
import { useFormularios } from "@/features/formularios/hooks/useFormularios";
import { PerfilSidebar } from "./PerfilSidebar";
import { PerfilQuickStats } from "./PerfilQuickStats";
import { PerfilPersonalData } from "./PerfilPersonalData";
import { PerfilContactData } from "./PerfilContactData";
import { PerfilSecurityData } from "./PerfilSecurityData";
import { EliminarFotoModal } from "./EliminarFotoModal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { UpdateUsuarioPayload } from "../types/perfil.types";
import {
  UserCircle, Loader2, CheckCircle2, AlertCircle, Baby, GraduationCap, Briefcase,
} from "lucide-react";
import { getDocRule, limpiarDocumento } from "@/features/empleados/constants/empleados.constants";

/* ─────────── sub-componentes estáticos ─────────── */

function EditableField({ label, value, name, onChange, placeholder, disabled, type = "text" }: {
  label: string; value: string; name: keyof UpdateUsuarioPayload;
  onChange: (name: keyof UpdateUsuarioPayload, value: string) => void;
  placeholder?: string; disabled?: boolean; type?: string;
}) {
  return (
    <div className="flex flex-col space-y-1.5">
      <label className="text-[9px] font-black text-muted-foreground uppercase tracking-wider">{label}</label>
      <Input
        value={value ?? ""} name={name} type={type} placeholder={placeholder} disabled={disabled}
        onChange={(e) => onChange(name, e.target.value)}
        className="h-9 text-sm font-medium rounded-lg border-border focus:border-[#004a99] focus:ring-[#004a99]/20"
      />
    </div>
  );
}

function SelectField({ label, value, name, options, onChange, placeholder = "Seleccionar...", disabled }: {
  label: string; value: number | string | undefined | null; name: keyof UpdateUsuarioPayload;
  options: { id: number; name: string }[];
  onChange: (name: keyof UpdateUsuarioPayload, value: number | undefined) => void;
  placeholder?: string; disabled?: boolean;
}) {
  return (
    <div className="flex flex-col space-y-1.5">
      <label className="text-[9px] font-black text-muted-foreground uppercase tracking-wider">{label}</label>
      <select
        value={value ?? ""} disabled={disabled}
        onChange={(e) => onChange(name, e.target.value ? Number(e.target.value) : undefined)}
        className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm font-medium focus:border-[#004a99] focus:outline-none focus:ring-2 focus:ring-[#004a99]/20"
      >
        <option value="" disabled hidden>{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>{opt.name}</option>
        ))}
      </select>
    </div>
  );
}

const InfoItem = React.memo(function InfoItem({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex flex-col space-y-0.5">
      <span className="text-[9px] font-black text-muted-foreground uppercase tracking-wider">{label}</span>
      <span className="text-sm font-bold text-foreground">{value || "—"}</span>
    </div>
  );
});

/* ✅✅ RELOJ AISLADO: solo este bloque re-renderiza cada segundo (VPS/CPU felices) */
const RelojHeader = React.memo(function RelojHeader() {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const formattedTime = now
    .toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true })
    .replace("a. m.", "AM").replace("p. m.", "PM");
  const formattedDate = now.toLocaleDateString("es-PE", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
  return (
    <div className="text-right">
      <p suppressHydrationWarning className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white">
        {formattedTime}
      </p>
      <p suppressHydrationWarning className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
        {formattedDate}
      </p>
    </div>
  );
});

/* ─────────── contenedor principal ─────────── */

export function PerfilContainer() {
  const { profile, loading, error, updateProfile, uploadFoto, deleteFoto } = usePerfil();
  const { data: catalogos } = useFormularios();

  const originalIdsRef = React.useRef<{ id_distrito?: number; id_banco?: number; id_nacionalidad?: number; id_doc_identidad?: number }>({});
  const isEditingRef = React.useRef(false);
  const [isEditing, setIsEditing] = React.useState(false);
  const [formValues, setFormValues] = React.useState<UpdateUsuarioPayload>({});
  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [deletingFoto, setDeletingFoto] = React.useState(false);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => { isEditingRef.current = isEditing; }, [isEditing]);

  // ✅ Inicializa o resincroniza el form cuando cambia el perfil o al salir del modo edición
  React.useEffect(() => {
    if (!profile.id || isEditing) return;
    const matchByName = (list: { id: number; name: string }[] | undefined, name: string | null) =>
      name ? list?.find((o) => o.name.trim().toLowerCase() === name.trim().toLowerCase())?.id : undefined;
    const id_distrito = matchByName(catalogos?.distrito, profile.distrito);
    const id_banco = matchByName(catalogos?.banco, profile.banco);
    const id_nacionalidad = matchByName(catalogos?.nacionalidad, profile.nacionalidad);
    const id_doc_identidad = matchByName(catalogos?.["doc-identidad"], profile.tipo_documento);
    originalIdsRef.current = { id_distrito, id_banco, id_nacionalidad, id_doc_identidad };
    setFormValues({
      nombres: profile.nombres,
      apellidos: profile.apellidos,
      fecha_nacimiento: profile.fecha_nacimiento ?? "",
      direccion: profile.direccion ?? "",
      correo_personal: profile.correo_personal ?? "",
      telefono: profile.telefono ?? "",
      whatsapp: profile.whatsapp ?? "",
      telefono_emergencia: profile.telefono_emergencia ?? "",
      contacto_emergencia: profile.contacto_emergencia ?? "",
      numero_documento: profile.numero_documento ?? "",
      cci: profile.cci ?? "",
      numero_cuenta: profile.numero_cuenta ?? "",
      id_distrito,
      id_banco,
      id_nacionalidad,
      id_doc_identidad,
    });
  }, [profile, catalogos, isEditing]);

  React.useEffect(() => {
    if (!successMsg) return;
    const t = setTimeout(() => setSuccessMsg(null), 3000);
    return () => clearTimeout(t);
  }, [successMsg]);

  React.useEffect(() => {
    if (!errorMsg) return;
    const t = setTimeout(() => setErrorMsg(null), 4000);
    return () => clearTimeout(t);
  }, [errorMsg]);

  const getRoleLabel = React.useCallback(() => {
    const rol = profile.rol?.toLowerCase();
    if (rol === "admin") return "Administrador";
    if (rol === "supervisor") return "Supervisor";
    if (profile.rol) return profile.rol.charAt(0).toUpperCase() + profile.rol.slice(1).toLowerCase();
    return profile.tipo_empleado ? profile.tipo_empleado.replace(/_/g, " ") : "Colaborador";
  }, [profile.rol, profile.tipo_empleado]);

  const handleFieldChange = React.useCallback(
    (name: keyof UpdateUsuarioPayload, value: string) =>
      setFormValues((prev) => ({ ...prev, [name]: value })),
    [],
  );

  const handleSelectChange = React.useCallback(
    (name: keyof UpdateUsuarioPayload, value: number | undefined) =>
      setFormValues((prev) => ({ ...prev, [name]: value })),
    [],
  );

  const handleAvatarClick = React.useCallback(() => fileInputRef.current?.click(), []);

  // ✅✅ FOTO: sin reload — el estado + contexto actualizan todo el UI al instante
  const handleAvatarFile = React.useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setErrorMsg("La imagen no debe superar 5MB"); return; }
    setUploading(true);
    setErrorMsg(null);
    try {
      await uploadFoto(file);
      setSuccessMsg("Foto actualizada correctamente");
    } catch (err) {
      console.error("Error al subir foto:", err);
      setErrorMsg("Error al subir la foto");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [uploadFoto]);

  const [confirmDeleteFotoOpen, setConfirmDeleteFotoOpen] = React.useState(false);

  const handleOpenConfirmDeleteFoto = React.useCallback(() => {
    setConfirmDeleteFotoOpen(true);
  }, []);

  const handleConfirmDeleteFoto = React.useCallback(async () => {
    setDeletingFoto(true);
    setErrorMsg(null);
    try {
      await deleteFoto();
      setSuccessMsg("Foto de perfil eliminada");
    } catch (err) {
      console.error("Error al eliminar foto:", err);
      setErrorMsg("Error al eliminar la foto");
    } finally {
      setDeletingFoto(false);
      setConfirmDeleteFotoOpen(false);
    }
  }, [deleteFoto]);

  const handleStartEditing = React.useCallback(() => {
    setIsEditing(true);
    setSuccessMsg(null);
    setErrorMsg(null);
  }, []);

  const handleCancel = React.useCallback(() => {
    setIsEditing(false);
    setFormValues({
      nombres: profile.nombres,
      apellidos: profile.apellidos,
      fecha_nacimiento: profile.fecha_nacimiento ?? "",
      direccion: profile.direccion ?? "",
      correo_personal: profile.correo_personal ?? "",
      telefono: profile.telefono ?? "",
      whatsapp: profile.whatsapp ?? "",
      telefono_emergencia: profile.telefono_emergencia ?? "",
      contacto_emergencia: profile.contacto_emergencia ?? "",
      numero_documento: profile.numero_documento ?? "",
      cci: profile.cci ?? "",
      numero_cuenta: profile.numero_cuenta ?? "",
      id_distrito: originalIdsRef.current.id_distrito,
      id_banco: originalIdsRef.current.id_banco,
      id_nacionalidad: originalIdsRef.current.id_nacionalidad,
      id_doc_identidad: originalIdsRef.current.id_doc_identidad,
    });
  }, [profile]);

  // ✅✅ GUARDAR: con validaciones estrictas y actualización en tiempo real
  const handleSave = React.useCallback(async () => {
    setErrorMsg(null);

    // 1. Validación de Correo Personal
    if (formValues.correo_personal && formValues.correo_personal.trim() !== "") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formValues.correo_personal.trim())) {
        setErrorMsg("El correo electrónico personal no ha sido llenado correctamente (ejemplo: correo@dominio.com)");
        return;
      }
    }

    // 2. Validación de Número de Cuenta (10 a 20 dígitos)
    if (formValues.numero_cuenta && formValues.numero_cuenta.trim() !== "") {
      const cuentaClean = formValues.numero_cuenta.trim();
      if (!/^\d{10,20}$/.test(cuentaClean)) {
        setErrorMsg("El número de cuenta no ha sido llenado correctamente. Debe contener entre 10 y 20 dígitos numéricos.");
        return;
      }
    }

    // 3. Validación de CCI (exactamente 20 dígitos)
    if (formValues.cci && formValues.cci.trim() !== "") {
      const cciClean = formValues.cci.trim();
      if (!/^\d{20}$/.test(cciClean)) {
        setErrorMsg("El CCI (Código de Cuenta Interbancario) no ha sido llenado correctamente. Debe contener exactamente 20 dígitos numéricos.");
        return;
      }
    }

    // 4. Validación de Documento de Identidad según reglas por tipo
    if (formValues.id_doc_identidad && formValues.numero_documento && formValues.numero_documento.trim() !== "") {
      const tipoNombre = catalogos?.["doc-identidad"]?.find((d) => d.id === formValues.id_doc_identidad)?.name ?? "";
      const rule = getDocRule(tipoNombre);
      const docClean = limpiarDocumento(formValues.numero_documento, rule);
      if (rule.soloNumeros && docClean.length !== rule.max && (tipoNombre.toUpperCase() === "DNI" || tipoNombre.toUpperCase().includes("DNI"))) {
        setErrorMsg(`El DNI debe contener exactamente ${rule.max} dígitos numéricos.`);
        return;
      }
    }

    setSaving(true);
    try {
      const payload: UpdateUsuarioPayload = {};
      if (formValues.nombres !== profile.nombres) payload.nombres = formValues.nombres;
      if (formValues.apellidos !== profile.apellidos) payload.apellidos = formValues.apellidos;
      if (formValues.fecha_nacimiento !== (profile.fecha_nacimiento ?? "")) payload.fecha_nacimiento = formValues.fecha_nacimiento;
      if (formValues.direccion !== (profile.direccion ?? "")) payload.direccion = formValues.direccion;
      if (formValues.correo_personal !== (profile.correo_personal ?? "")) payload.correo_personal = formValues.correo_personal;
      if (formValues.telefono !== (profile.telefono ?? "")) payload.telefono = formValues.telefono;
      if (formValues.whatsapp !== (profile.whatsapp ?? "")) payload.whatsapp = formValues.whatsapp;
      if (formValues.telefono_emergencia !== (profile.telefono_emergencia ?? "")) payload.telefono_emergencia = formValues.telefono_emergencia;
      if (formValues.contacto_emergencia !== (profile.contacto_emergencia ?? "")) payload.contacto_emergencia = formValues.contacto_emergencia;
      if (formValues.numero_documento !== (profile.numero_documento ?? "")) payload.numero_documento = formValues.numero_documento;
      if (formValues.cci !== (profile.cci ?? "")) payload.cci = formValues.cci;
      if (formValues.numero_cuenta !== (profile.numero_cuenta ?? "")) payload.numero_cuenta = formValues.numero_cuenta;
      if (formValues.id_distrito !== originalIdsRef.current.id_distrito) payload.id_distrito = formValues.id_distrito;
      if (formValues.id_banco !== originalIdsRef.current.id_banco) payload.id_banco = formValues.id_banco;
      if (formValues.id_nacionalidad !== originalIdsRef.current.id_nacionalidad) payload.id_nacionalidad = formValues.id_nacionalidad;
      if (formValues.id_doc_identidad !== originalIdsRef.current.id_doc_identidad) payload.id_doc_identidad = formValues.id_doc_identidad;

      if (Object.keys(payload).length === 0) {
        setSuccessMsg("No hay cambios para guardar");
        isEditingRef.current = false;
        setIsEditing(false);
        return;
      }
      const updated = await updateProfile(payload);
      setSuccessMsg("Perfil actualizado correctamente");
      isEditingRef.current = false;
      setIsEditing(false); // ✅ vuelve a la vista con los datos nuevos, sin recargar
    } catch {
      setErrorMsg("Error al guardar los cambios");
    } finally {
      setSaving(false);
    }
  }, [formValues, profile, updateProfile, catalogos]);

  const sidebarProfile = React.useMemo(
    () =>
      isEditing
        ? { ...profile, nombres: formValues.nombres ?? profile.nombres, apellidos: formValues.apellidos ?? profile.apellidos }
        : profile,
    [isEditing, profile, formValues.nombres, formValues.apellidos],
  );

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-[#004a99]" />
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Cargando expediente...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <AlertCircle className="h-10 w-10 text-red-400" />
          <p className="text-sm font-bold text-red-500">{error}</p>
          <Button variant="outline" onClick={() => window.location.reload()} className="text-xs font-bold uppercase">
            Reintentar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-auto w-full font-inter p-4 md:p-6 lg:p-8 space-y-6 bg-transparent text-foreground animate-in fade-in duration-500">
      {successMsg && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 rounded-xl shadow-lg animate-in slide-in-from-top-2 duration-300 px-5 py-3"
          style={{ backgroundColor: "#ecfdf5", border: "1px solid #a7f3d0" }}>
          <CheckCircle2 className="h-5 w-5" style={{ color: "#059669" }} />
          <p className="text-sm font-bold" style={{ color: "#047857" }}>{successMsg}</p>
        </div>
      )}
      {errorMsg && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 rounded-xl shadow-lg animate-in slide-in-from-top-2 duration-300 px-5 py-3"
          style={{ backgroundColor: "#fef2f2", border: "1px solid #fecaca" }}>
          <AlertCircle className="h-5 w-5" style={{ color: "#ef4444" }} />
          <p className="text-sm font-bold" style={{ color: "#b91c1c" }}>{errorMsg}</p>
        </div>
      )}
      <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleAvatarFile} />

      <div className="relative z-10 space-y-6 flex flex-col w-full pb-10">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex min-w-0 items-center gap-4 text-left">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
              <UserCircle size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">Recursos Humanos</p>
              <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">Perfil Corporativo</h1>
              <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">Expediente digital del empleado</p>
            </div>
          </div>
          <RelojHeader />
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 border border-border rounded-xl overflow-hidden bg-background shadow-sm">
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-border">
            <PerfilSidebar
              profile={sidebarProfile}
              roleLabel={getRoleLabel()}
              isEditing={isEditing}
              saveDisabled={saving || uploading}
              deletingAvatar={deletingFoto}
              onAvatarClick={handleAvatarClick}
              onDeleteAvatarClick={handleOpenConfirmDeleteFoto}
              onEditClick={handleStartEditing}
              onSaveClick={handleSave}
              onCancelClick={handleCancel}
            />
          </div>

          <div className="lg:col-span-8 flex flex-col">
            <PerfilQuickStats profile={sidebarProfile} />
            <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
              <div className="space-y-8">
                {isEditing ? (
                  <section className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 pb-2 border-b-2 w-full" style={{ borderColor: "rgba(0,74,153,0.1)" }}>
                        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#004a99] text-white"><UserCircle size={14} /></div>
                        <h3 className="text-xs font-black text-foreground uppercase tracking-widest">Datos Personales</h3>
                        <span className="ml-auto text-[9px] uppercase tracking-widest text-amber-500 font-black">✏️ Editando</span>
                      </div>
                    </div>
                    <div className="grid gap-3">
                      <EditableField label="Nombres" name="nombres" value={formValues.nombres ?? ""} onChange={handleFieldChange} placeholder="Nombres completos" />
                      <EditableField label="Apellidos" name="apellidos" value={formValues.apellidos ?? ""} onChange={handleFieldChange} placeholder="Apellidos completos" />
                      <SelectField
                        label="Nacionalidad"
                        name="id_nacionalidad"
                        value={formValues.id_nacionalidad ?? ""}
                        options={catalogos?.nacionalidad ?? []}
                        onChange={handleSelectChange}
                        placeholder="Seleccionar nacionalidad..."
                      />
                      <SelectField
                        label="Tipo de Documento"
                        name="id_doc_identidad"
                        value={formValues.id_doc_identidad ?? ""}
                        options={catalogos?.["doc-identidad"] ?? []}
                        onChange={(name, value) => {
                          // Al cambiar tipo, limpiar y reformatear el número según las reglas nuevas
                          const tipoNombre = catalogos?.["doc-identidad"]?.find((d) => d.id === value)?.name ?? "";
                          const rule = getDocRule(tipoNombre);
                          const numLimpio = limpiarDocumento(formValues.numero_documento ?? "", rule);
                          setFormValues((prev) => ({ ...prev, [name]: value, numero_documento: numLimpio }));
                        }}
                        placeholder="Seleccionar tipo..."
                      />
                      <EditableField
                        label={(() => {
                          const tipoNombre = catalogos?.["doc-identidad"]?.find((d) => d.id === formValues.id_doc_identidad)?.name ?? "";
                          const rule = getDocRule(tipoNombre);
                          return `Número de Documento (${rule.hint})`;
                        })()}
                        name="numero_documento"
                        value={formValues.numero_documento ?? ""}
                        onChange={(name, value) => {
                          const tipoNombre = catalogos?.["doc-identidad"]?.find((d) => d.id === formValues.id_doc_identidad)?.name ?? "";
                          const rule = getDocRule(tipoNombre);
                          handleFieldChange(name, limpiarDocumento(value, rule));
                        }}
                        placeholder={(() => {
                          const tipoNombre = catalogos?.["doc-identidad"]?.find((d) => d.id === formValues.id_doc_identidad)?.name ?? "";
                          return getDocRule(tipoNombre).placeholder;
                        })()}
                      />
                      <EditableField label="Fecha de Nacimiento" name="fecha_nacimiento" value={formValues.fecha_nacimiento ?? ""} onChange={handleFieldChange} type="date" />
                      <EditableField label="Dirección" name="direccion" value={formValues.direccion ?? ""} onChange={handleFieldChange} placeholder="Dirección completa" />
                      <SelectField label="Distrito" name="id_distrito" value={formValues.id_distrito ?? ""} options={catalogos?.distrito ?? []} onChange={handleSelectChange} placeholder="Seleccionar distrito..." />
                    </div>
                  </section>
                ) : (
                  <PerfilPersonalData profile={sidebarProfile} />
                )}

                {isEditing ? (
                  <section className="space-y-6">
                    <div className="flex items-center gap-2 pb-2 border-b-2" style={{ borderColor: "rgba(0,163,224,0.1)" }}>
                      <div className="flex h-7 w-7 items-center justify-center rounded-md text-white" style={{ backgroundColor: "#00a3e0" }}><UserCircle size={14} /></div>
                      <h3 className="text-xs font-black text-foreground uppercase tracking-widest">Contacto</h3>
                    </div>
                    <div className="grid gap-3">
                      <EditableField label="Teléfono (9 dígitos)" name="telefono" value={formValues.telefono ?? ""} onChange={(n, v) => handleFieldChange(n, v.replace(/\D/g, "").slice(0, 9))} placeholder="9 dígitos" />
                      <EditableField label="WhatsApp (9 dígitos)" name="whatsapp" value={formValues.whatsapp ?? ""} onChange={(n, v) => handleFieldChange(n, v.replace(/\D/g, "").slice(0, 9))} placeholder="9 dígitos" />
                      <EditableField label="Email Personal" name="correo_personal" value={formValues.correo_personal ?? ""} onChange={handleFieldChange} placeholder="correo@ejemplo.com" type="email" />
                      <EditableField label="Teléfono Emergencia (9 dígitos)" name="telefono_emergencia" value={formValues.telefono_emergencia ?? ""} onChange={(n, v) => handleFieldChange(n, v.replace(/\D/g, "").slice(0, 9))} placeholder="9 dígitos" />
                      <EditableField label="Contacto Emergencia" name="contacto_emergencia" value={formValues.contacto_emergencia ?? ""} onChange={handleFieldChange} placeholder="Nombre del contacto" />
                    </div>
                  </section>
                ) : (
                  <PerfilContactData profile={sidebarProfile} />
                )}
              </div>

              <div className="space-y-8">
                {isEditing ? (
                  <section className="space-y-6">
                    <div className="flex items-center gap-2 pb-2 border-b-2" style={{ borderColor: "rgba(13,148,136,0.3)" }}>
                      <div className="flex h-7 w-7 items-center justify-center rounded-md text-white" style={{ backgroundColor: "#0d9488" }}><UserCircle size={14} /></div>
                      <h3 className="text-xs font-black text-foreground uppercase tracking-widest">Datos Bancarios</h3>
                    </div>
                    <div className="grid gap-3">
                      <SelectField label="Banco" name="id_banco" value={formValues.id_banco ?? ""} options={catalogos?.banco ?? []} onChange={handleSelectChange} placeholder="Seleccionar banco..." />
                      <EditableField label="Número de Cuenta (10-20 dígitos)" name="numero_cuenta" value={formValues.numero_cuenta ?? ""} onChange={(n, v) => handleFieldChange(n, v.replace(/\D/g, "").slice(0, 20))} placeholder="Ej: 19400123456789" />
                      <EditableField label="CCI (20 dígitos exactos)" name="cci" value={formValues.cci ?? ""} onChange={(n, v) => handleFieldChange(n, v.replace(/\D/g, "").slice(0, 20))} placeholder="20 dígitos numéricos" />
                    </div>
                  </section>
                ) : (
                  <PerfilSecurityData profile={sidebarProfile} />
                )}

                <section className="space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b-2" style={{ borderColor: "rgba(124,58,237,0.3)" }}>
                    <div className="flex h-8 w-8 items-center justify-center rounded-md text-white" style={{ backgroundColor: "#7c3aed" }}><Briefcase size={18} /></div>
                    <h3 className="text-sm font-black text-foreground uppercase tracking-widest">Información Laboral</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pl-1">
                    <InfoItem label="Rol" value={profile.rol} />
                    {profile.practicante && (
                      <InfoItem label="Modalidad" value="Conteo por horas" />
                    )}
                  </div>
                </section>

                {/* ✅✅ BLOQUE G: prácticas con ciclo y etiquetas claras */}
                {profile.practicante && (
                  <section className="space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b-2" style={{ borderColor: "rgba(192,38,211,0.3)" }}>
                      <div className="flex h-7 w-7 items-center justify-center rounded-md text-white" style={{ backgroundColor: "#c026d3" }}><GraduationCap size={14} /></div>
                      <h3 className="text-xs font-black text-foreground uppercase tracking-widest">Prácticas Profesionales</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pl-1">
                      <InfoItem label="Institución" value={profile.practicante.instituto || profile.practicante.institucion} />
                      <InfoItem label="Carrera" value={profile.practicante.carrera} />
                      <InfoItem label="Ciclo" value={profile.practicante.ciclo} />
                      <InfoItem label="Fin de convenio" value={profile.practicante.fecha_fin} />
                      <InfoItem label="Inicio (auto)" value={profile.practicante.fecha_inicio} />
                    </div>
                  </section>
                )}

                {profile.hijos.length > 0 && (
                  <section className="space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b-2" style={{ borderColor: "rgba(236,72,153,0.3)" }}>
                      <div className="flex h-7 w-7 items-center justify-center rounded-md text-white" style={{ backgroundColor: "#ec4899" }}><Baby size={14} /></div>
                      <h3 className="text-xs font-black text-foreground uppercase tracking-widest">Hijos ({profile.hijos.length})</h3>
                    </div>
                    <div className="space-y-2 pl-1">
                      {profile.hijos.map((hijo) => (
                        <div key={hijo.id} className="flex items-center justify-between rounded-lg border border-border bg-muted/50 px-4 py-3">
                          <span className="text-sm font-bold text-foreground">{hijo.nombres} {hijo.apellidos}</span>
                          <span className="text-xs font-medium text-muted-foreground">{hijo.fecha_nacimiento}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>

            {isEditing && (
              <div className="p-6 border-t border-border bg-muted/50">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Modo Edición</p>
                    <p className="text-sm text-muted-foreground mt-0.5">Presiona guardar para aplicar los cambios o cancelar para descartarlos.</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="border-border text-foreground font-bold text-[10px] h-10 rounded-lg uppercase tracking-wider px-6" onClick={handleCancel}>
                      Cancelar
                    </Button>
                    <Button className="bg-[#004a99] hover:bg-[#003a7a] text-white font-bold text-[10px] h-10 rounded-lg uppercase tracking-wider px-6" onClick={handleSave} disabled={saving}>
                      {saving ? (<><Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />Guardando...</>) : "Guardar Perfil"}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <EliminarFotoModal
        isOpen={confirmDeleteFotoOpen}
        onClose={() => setConfirmDeleteFotoOpen(false)}
        onConfirm={handleConfirmDeleteFoto}
        userName={`${profile.nombres} ${profile.apellidos}`.trim()}
        isDeleting={deletingFoto}
      />
    </div>
  );
}