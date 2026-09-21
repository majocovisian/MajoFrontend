"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { X, Camera, Search, Check, UserX, Users, Crown, ShieldCheck } from "lucide-react";
import { getAvatarUrl, getInitialsFromNombreApellido } from "@/lib/media";
import type { Conversacion } from "../../types/chat.types";

interface GroupSettingsModalProps {
  abierto: boolean;
  conversacion: Conversacion | null;
  /** Puede gestionar el grupo: es el creador o un admin promovido. */
  esAdminDeGrupo: boolean;
  /** Solo true para quien creó el grupo - único que otorga/quita admin. */
  esCreadorDeGrupo: boolean;
  usuariosDisponibles: any[];
  onEditarGrupo: (data: { nombre?: string; url_avatar?: string }) => void;
  onAgregarMiembros: (nuevosIds: number[]) => void;
  onExpulsarMiembro: (idMiembro: number) => void;
  onOtorgarAdmin: (idMiembro: number, otorgar: boolean) => void;
  onSalirGrupo: () => void;
  onCerrar: () => void;
}

// Mismo lenguaje visual que NewGroupModal/NewChatModal/ReenviarMensajeModal.
// Dos columnas cuando quien mira puede gestionar el grupo (info+miembros a
// la izquierda, agregar miembros a la derecha); una sola columna de solo
// lectura para el resto (nombre, foto, integrantes).
export function GroupSettingsModal({
  abierto,
  conversacion,
  esAdminDeGrupo,
  esCreadorDeGrupo,
  usuariosDisponibles,
  onEditarGrupo,
  onAgregarMiembros,
  onExpulsarMiembro,
  onOtorgarAdmin,
  onSalirGrupo,
  onCerrar,
}: GroupSettingsModalProps) {
  const [nombre, setNombre] = useState(conversacion?.nombre || "");
  const [archivoAvatar, setArchivoAvatar] = useState<File | null>(null);
  const [previewAvatar, setPreviewAvatar] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [busquedaAgregar, setBusquedaAgregar] = useState("");
  const [seleccionadosAgregar, setSeleccionadosAgregar] = useState<
    Set<number>
  >(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (abierto && conversacion) {
      setNombre(conversacion.nombre || "");
      setArchivoAvatar(null);
      if (previewAvatar) URL.revokeObjectURL(previewAvatar);
      setPreviewAvatar(null);
      setGuardando(false);
      setBusquedaAgregar("");
      setSeleccionadosAgregar(new Set());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto, conversacion]);

  const listaUsuarios = Array.isArray(usuariosDisponibles)
    ? usuariosDisponibles
    : [];

  const candidatosAgregar = useMemo(
    () =>
      listaUsuarios
        .filter((u: any) => !(conversacion?.participantes ?? []).includes(u.id))
        .filter((u: any) =>
          `${u.nombres || ""} ${u.apellidos || ""}`
            .toLowerCase()
            .includes(busquedaAgregar.toLowerCase()),
        ),
    [listaUsuarios, busquedaAgregar, conversacion],
  );

  if (!abierto || !conversacion) return null;

  const idCreadorGrupo = conversacion.id_creador_grupo ?? null;
  const adminsGrupo = conversacion.admins_grupo ?? [];

  const handleElegirAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewAvatar) URL.revokeObjectURL(previewAvatar);
    setArchivoAvatar(file);
    setPreviewAvatar(URL.createObjectURL(file));
    e.target.value = "";
  };

  const handleGuardar = async () => {
    if (guardando) return;
    setGuardando(true);
    try {
      let urlAvatar: string | undefined;
      if (archivoAvatar) {
        const { chatService } = await import("../../services/chat.service");
        const subido = await chatService.subirArchivo(archivoAvatar);
        urlAvatar = subido.url;
      }
      onEditarGrupo({ nombre, url_avatar: urlAvatar });
    } finally {
      setGuardando(false);
    }
  };

  const toggleSeleccionAgregar = (id: number) => {
    setSeleccionadosAgregar((prev) => {
      const copia = new Set(prev);
      if (copia.has(id)) copia.delete(id);
      else copia.add(id);
      return copia;
    });
  };

  const handleAgregar = () => {
    if (seleccionadosAgregar.size === 0) return;
    onAgregarMiembros(Array.from(seleccionadosAgregar));
    setSeleccionadosAgregar(new Set());
    setBusquedaAgregar("");
  };

  const avatarActual = previewAvatar ?? getAvatarUrl(conversacion.url_avatar);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/60 p-4 text-base font-sans"
      onClick={onCerrar}
    >
      <div
        className={`bg-white dark:bg-[#0f172a] rounded-xl w-full ${
          esAdminDeGrupo ? "max-w-3xl" : "max-w-md"
        } max-h-[85vh] flex flex-col shadow-2xl border border-gray-200 dark:border-[#1e293b] animate-in fade-in zoom-in-95 duration-200`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-[#1e293b]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <Users className="w-5 h-5 text-[#004a99] dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {esAdminDeGrupo ? "Editar grupo" : "Información del grupo"}
            </h3>
          </div>
          <button
            onClick={onCerrar}
            className="p-2 hover:bg-gray-100 dark:hover:bg-[#1e293b] rounded-full transition-colors text-gray-500 dark:text-gray-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cuerpo: 2 columnas si puede gestionar, 1 sola si solo mira */}
        <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col md:flex-row">
          {/* Columna izquierda: foto, nombre, integrantes */}
          <div
            className={`flex-1 min-w-0 ${
              esAdminDeGrupo
                ? "md:border-r border-gray-200 dark:border-[#1e293b]"
                : ""
            }`}
          >
            <div className="flex items-center gap-4 p-5 border-b border-gray-200 dark:border-[#1e293b]">
              <button
                type="button"
                onClick={() => esAdminDeGrupo && fileInputRef.current?.click()}
                disabled={!esAdminDeGrupo}
                className="relative shrink-0 w-16 h-16 rounded-full bg-gray-100 dark:bg-[#1e293b] border border-dashed border-gray-300 dark:border-[#334155] flex items-center justify-center overflow-hidden group disabled:cursor-default"
                title={esAdminDeGrupo ? "Cambiar foto del grupo" : undefined}
              >
                {avatarActual ? (
                  <img src={avatarActual} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Camera className="w-6 h-6 text-gray-400 dark:text-gray-500" />
                )}
                {esAdminDeGrupo && (
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Camera className="w-5 h-5 text-white" />
                  </div>
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleElegirAvatar}
              />
              <div className="flex-1 min-w-0">
                <label className="text-[11px] text-gray-500 dark:text-gray-400 uppercase font-semibold mb-1 block">
                  Nombre del grupo
                </label>
                {esAdminDeGrupo ? (
                  <input
                    value={nombre ?? ""}
                    onChange={(e) => setNombre(e.target.value)}
                    maxLength={80}
                    className="w-full bg-gray-50 dark:bg-[#1e293b] border border-gray-200 dark:border-[#334155] rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#004a99] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#004a99]/10 transition-all"
                  />
                ) : (
                  <p className="text-sm font-semibold text-gray-900 dark:text-white truncate py-2">
                    {conversacion.nombre || "Conversación"}
                  </p>
                )}
              </div>
            </div>

            <div className="p-5">
              <p className="text-[11px] text-gray-500 dark:text-gray-400 uppercase font-semibold mb-2">
                Miembros ({conversacion.participantes?.length || 0})
              </p>
              <div className="space-y-1 max-h-64 overflow-y-auto custom-scrollbar">
                {conversacion.participantes?.map((id: number) => {
                  const u = listaUsuarios.find((x: any) => x.id === id);
                  const nombreCompleto = u
                    ? `${u.nombres || ""} ${u.apellidos || ""}`.trim()
                    : "";
                  const fotoUrl = u ? getAvatarUrl(u.url_foto_perfil) : null;
                  const esCreadorFila = id === idCreadorGrupo;
                  const esAdminFila = adminsGrupo.includes(id);

                  return (
                    <div
                      key={id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-[#1e293b]/50"
                    >
                      <div className="relative shrink-0">
                        {fotoUrl && (
                          <img
                            src={fotoUrl}
                            alt=""
                            className="w-9 h-9 rounded-full object-cover bg-gray-200 dark:bg-[#334155]"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                              e.currentTarget.nextElementSibling?.classList.remove(
                                "hidden",
                              );
                            }}
                          />
                        )}
                        <div
                          className={`w-9 h-9 rounded-full bg-[#004a99] dark:bg-blue-700 flex items-center justify-center text-white text-xs font-bold ${fotoUrl ? "hidden" : ""}`}
                        >
                          {getInitialsFromNombreApellido(u?.nombres, u?.apellidos)}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">
                          {nombreCompleto || "Usuario"}
                        </p>
                        {(esCreadorFila || esAdminFila) && (
                          <p
                            className={`flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide ${
                              esCreadorFila
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-[#004a99] dark:text-blue-400"
                            }`}
                          >
                            {esCreadorFila ? (
                              <>
                                <Crown className="w-3 h-3" /> Creador
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="w-3 h-3" /> Admin
                              </>
                            )}
                          </p>
                        )}
                      </div>

                      {!esCreadorFila && esCreadorDeGrupo && (
                        <button
                          onClick={() => onOtorgarAdmin(id, !esAdminFila)}
                          className="shrink-0 text-[11px] font-semibold text-[#004a99] dark:text-blue-400 hover:underline px-1"
                        >
                          {esAdminFila ? "Quitar admin" : "Hacer admin"}
                        </button>
                      )}

                      {!esCreadorFila && esAdminDeGrupo && (
                        <button
                          onClick={() => {
                            if (
                              confirm(
                                `¿Expulsar a ${nombreCompleto || "este usuario"} del grupo?`,
                              )
                            ) {
                              onExpulsarMiembro(id);
                            }
                          }}
                          title="Expulsar del grupo"
                          className="shrink-0 p-1.5 rounded-full text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <UserX className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Columna derecha: agregar miembros (solo quien gestiona) */}
          {esAdminDeGrupo && (
            <div className="flex-1 min-w-0 p-5">
              <p className="text-[11px] text-gray-500 dark:text-gray-400 uppercase font-semibold mb-2">
                Agregar miembros
              </p>
              <div className="relative mb-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  value={busquedaAgregar}
                  onChange={(e) => setBusquedaAgregar(e.target.value)}
                  placeholder="Buscar usuario..."
                  className="w-full bg-gray-50 dark:bg-[#1e293b] border border-gray-200 dark:border-[#334155] rounded-lg pl-9 pr-3 py-2 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#004a99] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#004a99]/10 placeholder:text-gray-400 transition-all"
                />
              </div>

              <div className="space-y-1 max-h-64 overflow-y-auto custom-scrollbar">
                {candidatosAgregar.length === 0 ? (
                  <p className="text-xs text-gray-500 dark:text-gray-400 text-center py-4">
                    No hay usuarios disponibles para agregar
                  </p>
                ) : (
                  candidatosAgregar.map((u: any) => {
                    const isSelected = seleccionadosAgregar.has(u.id);
                    const fotoUrl = getAvatarUrl(u.url_foto_perfil);
                    return (
                      <button
                        key={u.id}
                        onClick={() => toggleSeleccionAgregar(u.id)}
                        className={`flex items-center gap-3 w-full p-2 rounded-lg transition-all ${
                          isSelected
                            ? "bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800/30"
                            : "hover:bg-gray-50 dark:hover:bg-[#1e293b]/50 border border-transparent"
                        }`}
                      >
                        <div className="relative shrink-0">
                          {fotoUrl && (
                            <img
                              src={fotoUrl}
                              alt=""
                              className="w-8 h-8 rounded-full object-cover bg-gray-200 dark:bg-[#334155]"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                                e.currentTarget.nextElementSibling?.classList.remove(
                                  "hidden",
                                );
                              }}
                            />
                          )}
                          <div
                            className={`w-8 h-8 rounded-full bg-gray-300 dark:bg-[#334155] text-gray-600 dark:text-gray-300 flex items-center justify-center text-[11px] font-bold ${fotoUrl ? "hidden" : ""}`}
                          >
                            {getInitialsFromNombreApellido(u.nombres, u.apellidos)}
                          </div>
                        </div>
                        <span className="flex-1 text-left text-sm font-medium text-gray-800 dark:text-gray-100 truncate">
                          {u.nombres} {u.apellidos}
                        </span>
                        <div
                          className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center border-2 transition-colors ${
                            isSelected
                              ? "bg-[#004a99] dark:bg-blue-600 border-[#004a99] dark:border-blue-600"
                              : "border-gray-300 dark:border-[#334155]"
                          }`}
                        >
                          {isSelected && (
                            <Check className="w-3.5 h-3.5 text-white" />
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Acciones - pie FIJO (no dentro del área con scroll), así el botón
            de agregar siempre queda visible sin importar el tamaño de
            pantalla ni cuánto se haya scrolleado la lista de candidatos. */}
        <div className="p-4 border-t border-gray-200 dark:border-[#1e293b] bg-gray-50 dark:bg-[#0f172a]/50 rounded-b-xl flex flex-col gap-2">
          {esAdminDeGrupo && seleccionadosAgregar.size > 0 && (
            <button
              onClick={handleAgregar}
              className="w-full py-2.5 bg-[#004a99] hover:bg-[#003a7a] text-white rounded-lg text-sm font-bold transition-all shadow-sm"
            >
              Agregar ({seleccionadosAgregar.size})
            </button>
          )}
          {esAdminDeGrupo && (
            <button
              onClick={handleGuardar}
              disabled={guardando}
              className="w-full py-2.5 bg-[#004a99] hover:bg-[#003a7a] disabled:opacity-60 text-white rounded-lg text-sm font-bold transition-all shadow-sm"
            >
              {guardando ? "Guardando..." : "Guardar cambios"}
            </button>
          )}
          <button
            onClick={() => {
              if (confirm("¿Seguro que quieres salir de este grupo?")) {
                onSalirGrupo();
              }
            }}
            className="w-full py-2.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-sm font-bold transition-colors"
          >
            Salir del grupo
          </button>
        </div>
      </div>
    </div>
  );
}
