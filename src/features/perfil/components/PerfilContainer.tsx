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
import { UserProfile } from "../types/perfil.types";
import { UserCircle } from "lucide-react";

function EditableField({
  label,
  value,
  name,
  onChange,
  placeholder,
  disabled,
}: {
  label: string;
  value: string;
  name: keyof UserProfile;
  onChange: (name: keyof UserProfile, value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-col space-y-2 text-left">
      <label className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
        {label}
      </label>
      <Input
        value={value}
        name={name}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(event) => onChange(name, event.target.value)}
      />
    </div>
  );
}

export function PerfilContainer() {
  const { profile, updateAvatar, updateProfile } = usePerfil();
  const [currentTime, setCurrentTime] = React.useState(new Date());
  const [isEditing, setIsEditing] = React.useState(false);
  const [formValues, setFormValues] = React.useState<UserProfile>(profile);
  const [avatarPreview, setAvatarPreview] = React.useState(profile.avatarUrl);
  const [saving, setSaving] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).replace('a. m.', 'AM').replace('p. m.', 'PM');
  const formattedDate = currentTime.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const getRoleLabel = () => {
    switch (profile.role) {
      case "admin":
        return "Administrador de Sistemas";
      case "supervisor":
        return "Supervisor Senior / CEO";
      case "empleado":
        return "Colaborador Operativo";
      default:
        return "Usuario del Sistema";
    }
  };

  const handleFieldChange = (name: keyof UserProfile, value: string) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);
    setFormValues((prev) => ({ ...prev, avatarUrl: previewUrl }));
    setIsEditing(true);
  };

  const handleStartEditing = () => setIsEditing(true);

  const handleCancel = () => {
    setIsEditing(false);
    setFormValues(profile);
    setAvatarPreview(profile.avatarUrl);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const avatarChanged = avatarPreview !== profile.avatarUrl;

      if (avatarChanged) {
        await updateAvatar(avatarPreview);
      }

      await updateProfile({ ...formValues, avatarUrl: avatarPreview });
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const sidebarProfile = { ...formValues, avatarUrl: avatarPreview };

  return (
    <div className="relative h-auto w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500 text-left">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleAvatarFile}
      />
      <div className="relative z-10 space-y-8 flex flex-col w-full pb-10">
        {/* HEADER */}
        {/* ── HEADER ── */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex min-w-0 items-center gap-4 text-left">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
              <UserCircle size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
                Recursos Humanos
              </p>
              <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl">
                Perfil Corporativo
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500">
                Expediente digital del colaborador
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
            <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
              {formattedDate}
            </p>
          </div>
        </header>

        {/* LAYOUT CONTAINER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 border border-slate-200 rounded-md overflow-hidden bg-white">
          {/* Columna Izquierda: Sidebar (Component 1) */}
          <div className="lg:col-span-4 border-r border-slate-200">
            <PerfilSidebar
              profile={sidebarProfile}
              roleLabel={getRoleLabel()}
              isEditing={isEditing}
              saveDisabled={saving}
              onAvatarClick={handleAvatarClick}
              onEditClick={handleStartEditing}
              onSaveClick={handleSave}
              onCancelClick={handleCancel}
            />
          </div>

          {/* Columna Derecha */}
          <div className="lg:col-span-8 p-0 flex flex-col">
            {/* Quick Stats (Component 2) */}
            <PerfilQuickStats profile={sidebarProfile} />

            {/* Content Body */}
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-8">
                {isEditing ? (
                  <section className="space-y-8 text-left">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest mb-2">
                          Datos Personales
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Actualiza los datos básicos del perfil.
                        </p>
                      </div>
                      <span className="text-[10px] uppercase tracking-widest text-slate-500">
                        Modo edición
                      </span>
                    </div>
                    <div className="grid gap-4">
                      <EditableField
                        label="Nombres"
                        name="nombres"
                        value={formValues.nombres}
                        onChange={handleFieldChange}
                        placeholder="Nombres"
                      />
                      <EditableField
                        label="Apellidos"
                        name="apellidos"
                        value={formValues.apellidos}
                        onChange={handleFieldChange}
                        placeholder="Apellidos"
                      />
                      <EditableField
                        label="Documento"
                        name="dni"
                        value={formValues.dni}
                        onChange={handleFieldChange}
                        placeholder="Documento"
                      />
                      <EditableField
                        label="Nacionalidad"
                        name="nacionalidad"
                        value={formValues.nacionalidad}
                        onChange={handleFieldChange}
                        placeholder="Nacionalidad"
                      />
                      <EditableField
                        label="Fecha de Nacimiento"
                        name="fechaNacimiento"
                        value={formValues.fechaNacimiento}
                        onChange={handleFieldChange}
                        placeholder="DD/MM/AAAA"
                      />
                    </div>
                  </section>
                ) : (
                  <PerfilPersonalData profile={sidebarProfile} />
                )}

                {isEditing ? (
                  <section className="space-y-8 text-left">
                    <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest mb-4">
                      Contacto
                    </h3>
                    <div className="grid gap-4">
                      <EditableField
                        label="Teléfono"
                        name="telefono"
                        value={formValues.telefono}
                        onChange={handleFieldChange}
                        placeholder="Teléfono"
                      />
                      <EditableField
                        label="Email Personal"
                        name="emailPersonal"
                        value={formValues.emailPersonal}
                        onChange={handleFieldChange}
                        placeholder="Email personal"
                      />
                      <EditableField
                        label="Dirección"
                        name="direccion"
                        value={formValues.direccion}
                        onChange={handleFieldChange}
                        placeholder="Dirección"
                      />
                      <EditableField
                        label="Ciudad"
                        name="ciudad"
                        value={formValues.ciudad}
                        onChange={handleFieldChange}
                        placeholder="Ciudad"
                      />
                    </div>
                  </section>
                ) : (
                  <PerfilContactData profile={sidebarProfile} />
                )}
              </div>

              <div className="space-y-8">
                {isEditing ? (
                  <section className="space-y-8 text-left">
                    <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest mb-4">
                      Seguridad de Cuenta
                    </h3>
                    <div className="grid gap-4">
                      <EditableField
                        label="Usuario Sistema"
                        name="usuarioSistema"
                        value={formValues.usuarioSistema}
                        onChange={handleFieldChange}
                        placeholder="Usuario de sistema"
                      />
                      <EditableField
                        label="Email Corporativo"
                        name="emailCorporativo"
                        value={formValues.emailCorporativo}
                        onChange={handleFieldChange}
                        placeholder="Email corporativo"
                      />
                      <EditableField
                        label="Banco"
                        name="banco"
                        value={formValues.banco}
                        onChange={handleFieldChange}
                        placeholder="Banco"
                      />
                      <EditableField
                        label="CCI"
                        name="cci"
                        value={formValues.cci}
                        onChange={handleFieldChange}
                        placeholder="CCI"
                      />
                      <EditableField
                        label="Último Acceso"
                        name="ultimoAcceso"
                        value={formValues.ultimoAcceso}
                        onChange={handleFieldChange}
                        placeholder="Último acceso"
                        disabled
                      />
                    </div>
                  </section>
                ) : (
                  <PerfilSecurityData profile={sidebarProfile} />
                )}
              </div>
            </div>

            {isEditing && (
              <div className="p-8 border-t border-slate-200 bg-slate-50">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                      Guardando cambios
                    </p>
                    <p className="text-sm text-slate-600">
                      Presiona guardar para aplicar los cambios o cancelar para
                      descartarlos.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Button
                      variant="outline"
                      className="border-slate-200 text-slate-700 font-bold text-xs h-10 rounded-md uppercase"
                      onClick={handleCancel}
                    >
                      Cancelar
                    </Button>
                    <Button
                      className="bg-[#004a99] hover:bg-[#003a7a] text-white font-bold text-xs h-10 rounded-md uppercase"
                      onClick={handleSave}
                      disabled={saving}
                    >
                      Guardar Perfil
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
function replace(arg0: string, arg1: string) {
  throw new Error("Function not implemented.");
}

