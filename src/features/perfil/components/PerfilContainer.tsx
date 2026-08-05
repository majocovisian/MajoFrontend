// src/features/perfil/components/PerfilContainer.tsx
"use client";

import * as React from "react";
import { usePerfil } from "../hooks/usePerfil";
import { PerfilSidebar } from "./PerfilSidebar";
import { PerfilQuickStats } from "./PerfilQuickStats";
import { PerfilPersonalData } from "./PerfilPersonalData";
import { PerfilContactData } from "./PerfilContactData";
import { PerfilSecurityData } from "./PerfilSecurityData";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UpdateUsuarioPayload } from "../types/perfil.types";
import {
  UserCircle,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Baby,
  GraduationCap,
} from "lucide-react";

function EditableField({
  label,
  value,
  name,
  onChange,
  placeholder,
  disabled,
  type = "text",
}: {
  label: string;
  value: string;
  name: keyof UpdateUsuarioPayload;
  onChange: (name: keyof UpdateUsuarioPayload, value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  type?: string;
}) {
  return (
    <div className="flex flex-col space-y-1.5">
      <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
        {label}
      </label>
      <Input
        value={value ?? ""}
        name={name}
        type={type}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(name, e.target.value)}
        className="h-9 text-sm font-medium rounded-lg border-slate-200 focus:border-[#004a99] focus:ring-[#004a99]/20"
      />
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex flex-col space-y-0.5">
      <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
        {label}
      </span>
      <span className="text-sm font-bold text-slate-700">{value || "—"}</span>
    </div>
  );
}

function calcAntiguedad(fechaIngreso: string): string {
  if (!fechaIngreso) return "—";
  try {
    const inicio = new Date(fechaIngreso + "T00:00:00");
    const ahora = new Date();
    const meses =
      (ahora.getFullYear() - inicio.getFullYear()) * 12 +
      (ahora.getMonth() - inicio.getMonth());
    const años = Math.floor(meses / 12);
    const mesesRestantes = meses % 12;
    if (años === 0)
      return `${mesesRestantes} mes${mesesRestantes !== 1 ? "es" : ""}`;
    if (mesesRestantes === 0) return `${años} año${años !== 1 ? "s" : ""}`;
    return `${años} año${años !== 1 ? "s" : ""} ${mesesRestantes} mes${mesesRestantes !== 1 ? "es" : ""}`;
  } catch {
    return "—";
  }
}

export function PerfilContainer() {
  const { profile, loading, error, updateProfile, uploadFoto } = usePerfil();
  const [currentTime, setCurrentTime] = React.useState(new Date());
  const [isEditing, setIsEditing] = React.useState(false);
  const [formValues, setFormValues] = React.useState<UpdateUsuarioPayload>({});
  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Sincronizar formValues cuando profile carga
  React.useEffect(() => {
    if (profile.id) {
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
      });
    }
  }, [profile]);

  // Auto-dismiss mensajes
  React.useEffect(() => {
    if (successMsg) {
      const t = setTimeout(() => setSuccessMsg(null), 3000);
      return () => clearTimeout(t);
    }
  }, [successMsg]);

  React.useEffect(() => {
    if (errorMsg) {
      const t = setTimeout(() => setErrorMsg(null), 4000);
      return () => clearTimeout(t);
    }
  }, [errorMsg]);

  // Reloj
  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const formattedTime = currentTime
    .toLocaleTimeString("es-PE", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .replace("a. m.", "AM")
    .replace("p. m.", "PM");

  const formattedDate = currentTime.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const getRoleLabel = () => {
    const rol = profile.rol?.toLowerCase();
    if (rol === "admin") return "Administrador";
    if (rol === "supervisor") return "Supervisor";
    return profile.tipo_empleado
      ? profile.tipo_empleado.replace(/_/g, " ")
      : profile.rol || "Colaborador";
  };

  const handleFieldChange = (
    name: keyof UpdateUsuarioPayload,
    value: string,
  ) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleAvatarFile = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validar tamaño (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("La imagen no debe superar 5MB");
      return;
    }

    setUploading(true);
    setErrorMsg(null);
    try {
      await uploadFoto(file);
      setSuccessMsg("Foto actualizada correctamente");
    } catch {
      setErrorMsg("Error al subir la foto");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleStartEditing = () => {
    setIsEditing(true);
    setSuccessMsg(null);
    setErrorMsg(null);
  };

  const handleCancel = () => {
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
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setErrorMsg(null);
    try {
      const payload: UpdateUsuarioPayload = {};
      if (formValues.nombres !== profile.nombres)
        payload.nombres = formValues.nombres;
      if (formValues.apellidos !== profile.apellidos)
        payload.apellidos = formValues.apellidos;
      if (formValues.fecha_nacimiento !== (profile.fecha_nacimiento ?? ""))
        payload.fecha_nacimiento = formValues.fecha_nacimiento;
      if (formValues.direccion !== (profile.direccion ?? ""))
        payload.direccion = formValues.direccion;
      if (formValues.correo_personal !== (profile.correo_personal ?? ""))
        payload.correo_personal = formValues.correo_personal;
      if (formValues.telefono !== (profile.telefono ?? ""))
        payload.telefono = formValues.telefono;
      if (formValues.whatsapp !== (profile.whatsapp ?? ""))
        payload.whatsapp = formValues.whatsapp;
      if (
        formValues.telefono_emergencia !== (profile.telefono_emergencia ?? "")
      )
        payload.telefono_emergencia = formValues.telefono_emergencia;
      if (
        formValues.contacto_emergencia !== (profile.contacto_emergencia ?? "")
      )
        payload.contacto_emergencia = formValues.contacto_emergencia;
      if (formValues.numero_documento !== (profile.numero_documento ?? ""))
        payload.numero_documento = formValues.numero_documento;
      if (formValues.cci !== (profile.cci ?? "")) payload.cci = formValues.cci;
      if (formValues.numero_cuenta !== (profile.numero_cuenta ?? ""))
        payload.numero_cuenta = formValues.numero_cuenta;

      if (Object.keys(payload).length === 0) {
        setSuccessMsg("No hay cambios para guardar");
        setIsEditing(false);
        return;
      }

      await updateProfile(payload);
      setSuccessMsg("Perfil actualizado correctamente");
      setIsEditing(false);
    } catch {
      setErrorMsg("Error al guardar los cambios");
    } finally {
      setSaving(false);
    }
  };

  const sidebarProfile = isEditing
    ? {
        ...profile,
        nombres: formValues.nombres ?? profile.nombres,
        apellidos: formValues.apellidos ?? profile.apellidos,
      }
    : profile;

  // Loading
  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-[#004a99]" />
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">
            Cargando expediente...
          </p>
        </div>
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <AlertCircle className="h-10 w-10 text-red-400" />
          <p className="text-sm font-bold text-red-500">{error}</p>
          <Button
            variant="outline"
            onClick={() => window.location.reload()}
            className="text-xs font-bold uppercase"
          >
            Reintentar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-auto w-full font-inter p-4 md:p-6 lg:p-8 space-y-6 bg-transparent animate-in fade-in duration-500">
      {/* Toast de éxito */}
      {successMsg && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 shadow-lg animate-in slide-in-from-top-2 duration-300">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <p className="text-sm font-bold text-emerald-700">{successMsg}</p>
        </div>
      )}

      {/* Toast de error */}
      {errorMsg && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-3 shadow-lg animate-in slide-in-from-top-2 duration-300">
          <AlertCircle className="h-5 w-5 text-red-500" />
          <p className="text-sm font-bold text-red-600">{errorMsg}</p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleAvatarFile}
      />

      <div className="relative z-10 space-y-6 flex flex-col w-full pb-10">
        {/* HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
          <div className="flex min-w-0 items-center gap-4">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#004a99] text-white shadow-sm md:flex">
              <UserCircle size={24} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
                Recursos Humanos
              </p>
              <h1 className="mt-0.5 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl">
                Perfil Corporativo
              </h1>
              <p className="mt-1 text-xs font-medium text-slate-400">
                Expediente digital del colaborador · ID #{profile.id}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p
              suppressHydrationWarning
              className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl"
            >
              {formattedTime}
            </p>
            <p
              suppressHydrationWarning
              className="mt-1 text-[11px] font-bold capitalize text-slate-400"
            >
              {formattedDate}
            </p>
          </div>
        </header>

        {/* LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
          {/* Sidebar */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200">
            <PerfilSidebar
              profile={sidebarProfile}
              roleLabel={getRoleLabel()}
              isEditing={isEditing}
              saveDisabled={saving || uploading}
              onAvatarClick={handleAvatarClick}
              onEditClick={handleStartEditing}
              onSaveClick={handleSave}
              onCancelClick={handleCancel}
            />
          </div>

          {/* Contenido */}
          <div className="lg:col-span-8 flex flex-col">
            <PerfilQuickStats profile={sidebarProfile} />

            <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
              {/* Columna izquierda */}
              <div className="space-y-8">
                {isEditing ? (
                  <section className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 pb-2 border-b-2 border-[#004a99]/10 w-full">
                        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#004a99] text-white">
                          <UserCircle size={14} />
                        </div>
                        <div>
                          <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest">
                            Datos Personales
                          </h3>
                        </div>
                        <span className="ml-auto text-[9px] uppercase tracking-widest text-amber-500 font-black">
                          ✏️ Editando
                        </span>
                      </div>
                    </div>
                    <div className="grid gap-3">
                      <EditableField
                        label="Nombres"
                        name="nombres"
                        value={formValues.nombres ?? ""}
                        onChange={handleFieldChange}
                        placeholder="Nombres completos"
                      />
                      <EditableField
                        label="Apellidos"
                        name="apellidos"
                        value={formValues.apellidos ?? ""}
                        onChange={handleFieldChange}
                        placeholder="Apellidos completos"
                      />
                      <EditableField
                        label="Documento (DNI)"
                        name="numero_documento"
                        value={formValues.numero_documento ?? ""}
                        onChange={handleFieldChange}
                        placeholder="8 dígitos"
                      />
                      <EditableField
                        label="Fecha de Nacimiento"
                        name="fecha_nacimiento"
                        value={formValues.fecha_nacimiento ?? ""}
                        onChange={handleFieldChange}
                        type="date"
                      />
                      <EditableField
                        label="Dirección"
                        name="direccion"
                        value={formValues.direccion ?? ""}
                        onChange={handleFieldChange}
                        placeholder="Dirección completa"
                      />
                    </div>
                  </section>
                ) : (
                  <PerfilPersonalData profile={sidebarProfile} />
                )}

                {isEditing ? (
                  <section className="space-y-6">
                    <div className="flex items-center gap-2 pb-2 border-b-2 border-[#00a3e0]/10">
                      <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#00a3e0] text-white">
                        <UserCircle size={14} />
                      </div>
                      <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest">
                        Contacto
                      </h3>
                    </div>
                    <div className="grid gap-3">
                      <EditableField
                        label="Teléfono"
                        name="telefono"
                        value={formValues.telefono ?? ""}
                        onChange={handleFieldChange}
                        placeholder="9 dígitos"
                      />
                      <EditableField
                        label="WhatsApp"
                        name="whatsapp"
                        value={formValues.whatsapp ?? ""}
                        onChange={handleFieldChange}
                        placeholder="9 dígitos"
                      />
                      <EditableField
                        label="Email Personal"
                        name="correo_personal"
                        value={formValues.correo_personal ?? ""}
                        onChange={handleFieldChange}
                        placeholder="correo@ejemplo.com"
                        type="email"
                      />
                      <EditableField
                        label="Teléfono Emergencia"
                        name="telefono_emergencia"
                        value={formValues.telefono_emergencia ?? ""}
                        onChange={handleFieldChange}
                        placeholder="9 dígitos"
                      />
                      <EditableField
                        label="Contacto Emergencia"
                        name="contacto_emergencia"
                        value={formValues.contacto_emergencia ?? ""}
                        onChange={handleFieldChange}
                        placeholder="Nombre del contacto"
                      />
                    </div>
                  </section>
                ) : (
                  <PerfilContactData profile={sidebarProfile} />
                )}
              </div>

              {/* Columna derecha */}
              <div className="space-y-8">
                {isEditing ? (
                  <section className="space-y-6">
                    <div className="flex items-center gap-2 pb-2 border-b-2 border-emerald-200">
                      <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-600 text-white">
                        <UserCircle size={14} />
                      </div>
                      <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest">
                        Datos Bancarios
                      </h3>
                    </div>
                    <div className="grid gap-3">
                      <EditableField
                        label="Número de Cuenta"
                        name="numero_cuenta"
                        value={formValues.numero_cuenta ?? ""}
                        onChange={handleFieldChange}
                        placeholder="Número de cuenta"
                      />
                      <EditableField
                        label="CCI"
                        name="cci"
                        value={formValues.cci ?? ""}
                        onChange={handleFieldChange}
                        placeholder="Código de cuenta interbancaria"
                      />
                    </div>
                  </section>
                ) : (
                  <PerfilSecurityData profile={sidebarProfile} />
                )}

                {/* Info Laboral (siempre visible) */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b-2 border-slate-200">
                    <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-600 text-white">
                      <GraduationCap size={14} />
                    </div>
                    <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest">
                      Información Laboral
                    </h3>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pl-1">
                    <InfoItem label="Rol" value={profile.rol} />
                    <InfoItem
                      label="Tipo Empleado"
                      value={profile.tipo_empleado?.replace(/_/g, " ") ?? null}
                    />
                    <InfoItem label="Horario" value={profile.horario} />
                    <InfoItem label="Campaña" value={profile.campana} />
                    <InfoItem
                      label="Nacionalidad"
                      value={profile.nacionalidad}
                    />
                    <InfoItem
                      label="Antigüedad"
                      value={calcAntiguedad(profile.fecha_ingreso)}
                    />
                  </div>
                </section>

                {/* Practicante (condicional) */}
                {profile.practicante && (
                  <section className="space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b-2 border-purple-200">
                      <div className="flex h-7 w-7 items-center justify-center rounded-md bg-purple-600 text-white">
                        <GraduationCap size={14} />
                      </div>
                      <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest">
                        Prácticas Profesionales
                      </h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pl-1">
                      <InfoItem
                        label="Institución"
                        value={profile.practicante.institucion}
                      />
                      <InfoItem
                        label="Carrera"
                        value={profile.practicante.carrera}
                      />
                      <InfoItem
                        label="Inicio"
                        value={profile.practicante.fecha_inicio}
                      />
                      <InfoItem
                        label="Fin"
                        value={profile.practicante.fecha_fin}
                      />
                    </div>
                  </section>
                )}

                {/* Hijos (condicional) */}
                {profile.hijos.length > 0 && (
                  <section className="space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b-2 border-pink-200">
                      <div className="flex h-7 w-7 items-center justify-center rounded-md bg-pink-500 text-white">
                        <Baby size={14} />
                      </div>
                      <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest">
                        Hijos ({profile.hijos.length})
                      </h3>
                    </div>
                    <div className="space-y-2 pl-1">
                      {profile.hijos.map((hijo) => (
                        <div
                          key={hijo.id}
                          className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 px-4 py-3"
                        >
                          <span className="text-sm font-bold text-slate-700">
                            {hijo.nombres} {hijo.apellidos}
                          </span>
                          <span className="text-xs font-medium text-slate-400">
                            {hijo.fecha_nacimiento}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>

            {/* Footer de edición */}
            {isEditing && (
              <div className="p-6 border-t border-slate-200 bg-slate-50/80">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                      Modo Edición
                    </p>
                    <p className="text-sm text-slate-500 mt-0.5">
                      Presiona guardar para aplicar los cambios o cancelar para
                      descartarlos.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="border-slate-200 text-slate-600 font-bold text-[10px] h-10 rounded-lg uppercase tracking-wider px-6"
                      onClick={handleCancel}
                    >
                      Cancelar
                    </Button>
                    <Button
                      className="bg-[#004a99] hover:bg-[#003a7a] text-white font-bold text-[10px] h-10 rounded-lg uppercase tracking-wider px-6"
                      onClick={handleSave}
                      disabled={saving}
                    >
                      {saving ? (
                        <>
                          <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                          Guardando...
                        </>
                      ) : (
                        "Guardar Perfil"
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
