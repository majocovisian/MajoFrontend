"use client";

import { useState, useEffect, useCallback } from "react";
import { X, AlertTriangle, ShieldCheck } from "lucide-react";
import { useSession } from "@/features/auth/hooks/useSession";
import { chatService } from "../services/chat.service";
import type { Adjunto, Conversacion } from "../types/chat.types";
import { getAvatarUrl } from "@/lib/media";
import { getAbsoluteUrl } from "@/lib/imageCacheBuster";

// ==========================================
// 1. ImageModal
// ==========================================
interface ImageModalProps {
  url: string | null;
  onClose: () => void;
}

export function ImageModal({ url, onClose }: ImageModalProps) {
  useEffect(() => {
    if (!url) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [url, onClose]);

  if (!url) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-black/70"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 bg-[#2a3942] rounded-full hover:bg-[#3b4a54] transition-colors z-10"
      >
        <X className="w-5 h-5 text-white" />
      </button>
      <img
        src={url}
        alt="Vista completa"
        className="max-w-[95vw] max-h-[95vh] object-contain rounded-lg"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}

// ==========================================
// 2. DeleteConfirmModal
// ==========================================
interface DeleteConfirmModalProps {
  abierto: boolean;
  esAdmin: boolean;
  nombreConversacion?: string;
  onConfirmar: (paraTodos: boolean) => void;
  onCancelar: () => void;
}

export function DeleteConfirmModal({
  abierto,
  esAdmin,
  nombreConversacion = "esta conversación",
  onConfirmar,
  onCancelar,
}: DeleteConfirmModalProps) {
  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/50"
      onClick={onCancelar}
    >
      <div
        className="bg-[#233138] rounded-xl p-6 max-w-sm w-full mx-4 shadow-2xl border border-[#2a3942]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle className="w-6 h-6 text-red-400" />
          <h3 className="text-lg font-semibold text-[#e9edef]">
            Eliminar conversación
          </h3>
        </div>
        <p className="text-[#8696a0] text-sm mb-6">
          ¿Estás seguro de que deseas eliminar{" "}
          <strong>{nombreConversacion}</strong>? Esta acción no se puede
          deshacer.
        </p>
        <div className="flex flex-col gap-2">
          <button
            onClick={() => onConfirmar(false)}
            className="w-full py-2.5 px-4 bg-[#2a3942] hover:bg-[#3b4a54] text-[#e9edef] rounded-lg text-sm font-medium transition-colors"
          >
            Borrar para mí
          </button>
          {esAdmin && (
            <button
              onClick={() => onConfirmar(true)}
              className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Borrar para todos
            </button>
          )}
          <button
            onClick={onCancelar}
            className="w-full py-2.5 px-4 text-[#8696a0] hover:text-[#e9edef] text-sm transition-colors"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 3. NewChatModal
// ==========================================
interface NewChatModalProps {
  abierto: boolean;
  usuarios: any[];
  usuariosEnLinea: Set<number>;
  onCrear: (
    participantes: number[],
    nombre?: string,
    url_avatar?: string,
  ) => void;
  onCerrar: () => void;
  forzarGrupo?: boolean;
}

export function NewChatModal({
  abierto,
  usuarios,
  usuariosEnLinea,
  onCrear,
  onCerrar,
  forzarGrupo = false,
}: NewChatModalProps) {
  const [seleccionados, setSeleccionados] = useState<number[]>([]);
  const [nombreGrupo, setNombreGrupo] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const { getRole } = useSession();
  const miRol = getRole();
  const puedoVerAdmins = miRol === "admin" || miRol === "supervisor";

  useEffect(() => {
    if (!abierto) {
      setSeleccionados([]);
      setNombreGrupo("");
      setBusqueda("");
    }
  }, [abierto]);

  if (!abierto) return null;

  // ✅ CORREGIDO: Acceso directo a las propiedades
  const filtrados = usuarios.filter((u) =>
    `${u.nombres || ""} ${u.apellidos || ""}`
      .toLowerCase()
      .includes(busqueda.toLowerCase()),
  );

  const filtradosPorPermiso = filtrados.filter((u) => {
    const rol = u.rol?.toUpperCase();
    if (rol === "ADMIN" && !puedoVerAdmins) return false;
    return true;
  });

  const esGrupo = forzarGrupo || seleccionados.length > 1;

  const toggleUsuario = (id: number) => {
    setSeleccionados((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const ORDEN_ROLES: Record<string, number> = {
    ADMIN: 0,
    SUPERVISOR: 1,
    EMPLEADO: 2,
    PRACTICANTE: 3,
  };

  const agrupados = filtradosPorPermiso.reduce(
    (acc, u) => {
      const rol = u.rol || "Sin rol";
      if (!acc[rol]) acc[rol] = [];
      acc[rol].push(u);
      return acc;
    },
    {} as Record<string, any[]>,
  );

  const rolesOrdenados = Object.keys(agrupados).sort(
    (a, b) =>
      (ORDEN_ROLES[a.toUpperCase()] ?? 99) -
      (ORDEN_ROLES[b.toUpperCase()] ?? 99),
  );

  const etiquetaRol = (rol: string) => {
    const map: Record<string, string> = {
      ADMIN: "Administradores",
      SUPERVISOR: "Supervisores",
      EMPLEADO: "Empleados",
      PRACTICANTE: "Practicantes",
    };
    return map[rol.toUpperCase()] || rol;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/50"
      onClick={onCerrar}
    >
      <div
        className="bg-[#233138] rounded-xl w-full max-w-md max-h-[80vh] flex flex-col shadow-2xl border border-[#2a3942]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-[#2a3942]">
          <h3 className="text-lg font-semibold text-[#e9edef]">
            {esGrupo ? "Nuevo grupo" : "Nueva conversación"}
          </h3>
          <button
            onClick={onCerrar}
            className="p-1 hover:bg-[#2a3942] rounded-full"
          >
            <X className="w-5 h-5 text-[#8696a0]" />
          </button>
        </div>

        {esGrupo && (
          <div className="p-3 border-b border-[#2a3942]">
            <input
              value={nombreGrupo}
              onChange={(e) => setNombreGrupo(e.target.value)}
              placeholder="Nombre del grupo"
              className="w-full bg-[#2a3942] text-[#e9edef] rounded-lg px-3 py-2 text-sm outline-none placeholder:text-[#8696a0]"
            />
          </div>
        )}

        <div className="p-3 border-b border-[#2a3942]">
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar usuario..."
            className="w-full bg-[#2a3942] text-[#e9edef] rounded-lg px-3 py-2 text-sm outline-none placeholder:text-[#8696a0]"
          />
        </div>

        {seleccionados.length > 0 && (
          <div className="flex gap-2 px-3 py-2 border-b border-[#2a3942] overflow-x-auto">
            {seleccionados.map((id) => {
              const u = usuarios.find((x) => x.id === id);
              return (
                <button
                  key={id}
                  onClick={() => toggleUsuario(id)}
                  className="flex items-center gap-1 bg-[#06cf9c]/20 text-[#06cf9c] text-xs px-2 py-1 rounded-full shrink-0"
                >
                  {u?.nombres?.split(" ")[0]} <X className="w-3 h-3" />
                </button>
              );
            })}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
          {rolesOrdenados.map((rol) => (
            <div key={rol}>
              <p className="text-[10px] uppercase tracking-widest text-[#06cf9c] font-semibold px-3 py-2">
                {etiquetaRol(rol)}
              </p>
              {agrupados[rol].map((u: any) => (
                <button
                  key={u.id}
                  onClick={() => toggleUsuario(u.id)}
                  className={`flex items-center gap-3 w-full p-2.5 rounded-lg transition-colors ${seleccionados.includes(u.id) ? "bg-[#06cf9c]/10" : "hover:bg-[#2a3942]"}`}
                >
                  <div className="relative shrink-0">
                    {/* ✅ CORREGIDO: Evita src="" mostrando un div con inicial si no hay foto */}
                    {u.url_foto_perfil ? (
                      <img
                        src={getAvatarUrl(u.url_foto_perfil) ?? undefined}
                        alt=""
                        className="w-10 h-10 rounded-full object-cover bg-[#2a3942]"
                        onError={(e) =>
                          (e.currentTarget.style.display = "none")
                        }
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#2a3942] flex items-center justify-center text-[#8696a0] font-semibold">
                        {u.nombres?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    {usuariosEnLinea.has(u.id) && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[#233138]" />
                    )}
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className="text-sm text-[#e9edef] truncate">
                      {u.nombres} {u.apellidos}
                    </p>
                    <p className="text-[11px] text-[#8696a0] truncate">
                      {u.tipo_empleado || u.rol}
                    </p>
                  </div>
                  {seleccionados.includes(u.id) && (
                    <span className="text-[#06cf9c] text-sm">✓</span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </div>

        <div className="p-3 border-t border-[#2a3942]">
          <button
            disabled={seleccionados.length === 0}
            onClick={() =>
              onCrear(seleccionados, esGrupo ? nombreGrupo : undefined)
            }
            className="w-full py-2.5 bg-[#06cf9c] hover:bg-[#05b389] disabled:bg-[#2a3942] disabled:text-[#8696a0] text-[#111b21] rounded-lg text-sm font-semibold transition-colors"
          >
            {esGrupo ? `Crear grupo (${seleccionados.length})` : "Iniciar chat"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 4. NewGroupModal (Wrapper)
// ==========================================
export function NewGroupModal(props: Omit<NewChatModalProps, "forzarGrupo">) {
  return <NewChatModal {...props} forzarGrupo={true} />;
}

// ==========================================
// 5. GroupSettingsModal
// ==========================================
interface GroupSettingsModalProps {
  abierto: boolean;
  conversacion: Conversacion | null;
  esAdminDeGrupo: boolean;
  usuariosDisponibles: any[];
  onEditarGrupo: (data: { nombre?: string; url_avatar?: string }) => void;
  onAgregarMiembros: (nuevosIds: number[]) => void;
  onExpulsarMiembro: (idMiembro: number) => void;
  onSalirGrupo: () => void;
  onCerrar: () => void;
}

export function GroupSettingsModal({
  abierto,
  conversacion,
  esAdminDeGrupo,
  usuariosDisponibles,
  onEditarGrupo,
  onAgregarMiembros,
  onExpulsarMiembro,
  onSalirGrupo,
  onCerrar,
}: GroupSettingsModalProps) {
  const [nombre, setNombre] = useState(conversacion?.nombre || "");
  const [seleccionados, setSeleccionados] = useState<number[]>([]);

  useEffect(() => {
    if (abierto && conversacion) {
      setNombre(conversacion.nombre || "");
      setSeleccionados([]);
    }
  }, [abierto, conversacion]);

  if (!abierto || !conversacion) return null;

  const handleGuardar = () => {
    onEditarGrupo({ nombre });
  };

  const handleAgregar = () => {
    if (seleccionados.length > 0) {
      onAgregarMiembros(seleccionados);
      setSeleccionados([]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/50"
      onClick={onCerrar}
    >
      <div
        className="bg-[#233138] rounded-xl w-full max-w-md max-h-[80vh] flex flex-col shadow-2xl border border-[#2a3942]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-[#2a3942]">
          <h3 className="text-lg font-semibold text-[#e9edef]">
            Configuración del Grupo
          </h3>
          <button
            onClick={onCerrar}
            className="p-1 hover:bg-[#2a3942] rounded-full"
          >
            <X className="w-5 h-5 text-[#8696a0]" />
          </button>
        </div>

        <div className="p-4 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
          <div>
            <label className="text-xs text-[#8696a0] uppercase font-semibold mb-1 block">
              Nombre del grupo
            </label>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              disabled={!esAdminDeGrupo}
              className="w-full bg-[#2a3942] text-[#e9edef] rounded-lg px-3 py-2 text-sm outline-none placeholder:text-[#8696a0] disabled:opacity-50"
            />
          </div>

          <div>
            <label className="text-xs text-[#8696a0] uppercase font-semibold mb-2 block">
              Miembros ({conversacion.participantes?.length || 0})
            </label>
            <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
              {conversacion.participantes?.map((id: number) => {
                // ✅ CORREGIDO: Fallback plano
                const u = usuariosDisponibles.find((x: any) => x.id === id) || {
                  nombres: "Usuario",
                  apellidos: "Desconocido",
                };
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between bg-[#2a3942] p-2 rounded-lg"
                  >
                    <span className="text-sm text-[#e9edef]">
                      {u.nombres} {u.apellidos}
                    </span>
                    {esAdminDeGrupo && (
                      <button
                        onClick={() => onExpulsarMiembro(id)}
                        className="text-red-400 hover:text-red-300 text-xs font-medium"
                      >
                        Expulsar
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {esAdminDeGrupo && (
            <div>
              <label className="text-xs text-[#8696a0] uppercase font-semibold mb-2 block">
                Agregar miembros
              </label>
              <select
                className="w-full bg-[#2a3942] text-[#e9edef] rounded-lg px-3 py-2 text-sm outline-none mb-2"
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (
                    val &&
                    !seleccionados.includes(val) &&
                    !conversacion.participantes.includes(val)
                  ) {
                    setSeleccionados([...seleccionados, val]);
                  }
                  e.target.value = "";
                }}
              >
                <option value="">Seleccionar usuario...</option>
                {usuariosDisponibles
                  .filter(
                    (u: any) => !conversacion.participantes.includes(u.id),
                  )
                  .map((u: any) => (
                    <option key={u.id} value={u.id}>
                      {u.nombres} {u.apellidos}
                    </option>
                  ))}
              </select>

              {seleccionados.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {seleccionados.map((id) => {
                    const u = usuariosDisponibles.find((x: any) => x.id === id);
                    return (
                      <span
                        key={id}
                        className="bg-[#06cf9c]/20 text-[#06cf9c] text-xs px-2 py-1 rounded-full flex items-center gap-1"
                      >
                        {u?.nombres}
                        <X
                          className="w-3 h-3 cursor-pointer hover:text-white"
                          onClick={() =>
                            setSeleccionados(
                              seleccionados.filter((x) => x !== id),
                            )
                          }
                        />
                      </span>
                    );
                  })}
                  <button
                    onClick={handleAgregar}
                    className="bg-[#06cf9c] text-[#111b21] text-xs px-3 py-1 rounded-full font-semibold hover:bg-[#05b389]"
                  >
                    Agregar
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[#2a3942] flex flex-col gap-2">
          {esAdminDeGrupo && (
            <button
              onClick={handleGuardar}
              className="w-full py-2.5 bg-[#06cf9c] hover:bg-[#05b389] text-[#111b21] rounded-lg text-sm font-semibold transition-colors"
            >
              Guardar Cambios
            </button>
          )}
          <button
            onClick={onSalirGrupo}
            className="w-full py-2.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg text-sm font-semibold transition-colors"
          >
            Salir del grupo
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 6. AdminPermissionsModal
// ==========================================
interface AdminPermissionsModalProps {
  abierto: boolean;
  onCerrar: () => void;
  onPermisoCambiado: (idEmpleado: number, permitido: boolean) => void;
}

export function AdminPermissionsModal({
  abierto,
  onCerrar,
  onPermisoCambiado,
}: AdminPermissionsModalProps) {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [cargando, setCargando] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  const cargarUsuarios = useCallback(async () => {
    setCargando(true);
    try {
      const data = await chatService.obtenerUsuarios();
      const filtrados = data.filter((u: any) => {
        const rol = u.rol?.toUpperCase();
        return rol === "EMPLEADO" || rol === "PRACTICANTE";
      });
      setUsuarios(filtrados);
    } catch (error) {
      console.error("Error cargando usuarios para permisos:", error);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (abierto) {
      cargarUsuarios();
    }
  }, [abierto, cargarUsuarios]);

  const handleToggle = async (usuario: any, nuevoEstado: boolean) => {
    try {
      await chatService.cambiarPermisoChatAdmin(usuario.id, nuevoEstado);
      setUsuarios((prev) =>
        prev.map((u) =>
          u.id === usuario.id ? { ...u, permiso_chat_admin: nuevoEstado } : u,
        ),
      );
      onPermisoCambiado(usuario.id, nuevoEstado);
    } catch (error) {
      console.error("Error actualizando permiso:", error);
    }
  };

  if (!abierto) return null;

  const usuariosFiltrados = usuarios.filter((u) => {
    const nombre = `${u.nombres} ${u.apellidos}`.toLowerCase();
    return nombre.includes(busqueda.toLowerCase());
  });

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onCerrar}
    >
      <div
        className="bg-[#202c33] rounded-xl shadow-2xl w-full max-w-2xl border border-[#2a3942] flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-[#2a3942]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#06cf9c]" />
            <h2 className="text-lg font-semibold text-[#e9edef]">
              Permisos de Acceso al Administrador
            </h2>
          </div>
          <button
            onClick={onCerrar}
            className="p-2 hover:bg-[#2a3942] rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-[#8696a0]" />
          </button>
        </div>

        <div className="p-4 border-b border-[#2a3942]">
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar empleado o practicante..."
            className="w-full bg-[#111b21] border border-[#2a3942] rounded-lg px-4 py-2 text-sm text-[#e9edef] outline-none focus:border-[#06cf9c] placeholder:text-[#8696a0]"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
          {cargando ? (
            <div className="flex items-center justify-center h-32 text-[#8696a0] text-sm">
              Cargando usuarios...
            </div>
          ) : usuariosFiltrados.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-[#8696a0] text-sm">
              No se encontraron usuarios
            </div>
          ) : (
            <div className="space-y-1">
              {usuariosFiltrados.map((u) => {
                const tienePermiso = u.permiso_chat_admin || false;
                const nombre = `${u.nombres} ${u.apellidos}`;
                const rol = u.rol || "Usuario";

                return (
                  <div
                    key={u.id}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-[#2a3942] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#2a3942] flex items-center justify-center text-[#8696a0] font-semibold">
                        {nombre.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-[#e9edef] text-sm font-medium">
                          {nombre}
                        </p>
                        <p className="text-[#8696a0] text-xs">{rol}</p>
                      </div>
                    </div>

                    <label className="flex items-center gap-3 cursor-pointer">
                      <span
                        className={`text-xs font-medium ${tienePermiso ? "text-[#06cf9c]" : "text-[#8696a0]"}`}
                      >
                        {tienePermiso ? "Con acceso" : "Sin acceso"}
                      </span>
                      <div className="relative inline-block w-10 h-6 align-middle select-none">
                        <input
                          type="checkbox"
                          checked={tienePermiso}
                          onChange={(e) => handleToggle(u, e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-10 h-6 bg-[#3b4a54] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#06cf9c]"></div>
                      </div>
                    </label>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[#2a3942] text-xs text-[#8696a0] text-center">
          Al desmarcar a un usuario, el chat con el administrador se ocultará
          inmediatamente de su lista.
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 7. FilePreviewModal
// ==========================================
interface FilePreviewModalProps {
  adjunto: Adjunto | null;
  onClose: () => void;
}

export function FilePreviewModal({ adjunto, onClose }: FilePreviewModalProps) {
  if (!adjunto) return null;

  const handleDownload = () => {
    const link = document.createElement("a");
                    link.href = getAbsoluteUrl(adjunto.url);
    link.download = adjunto.nombre;
    link.target = "_blank";
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-black/70"
      onClick={onClose}
    >
      <div
        className="bg-[#233138] rounded-xl p-6 max-w-sm w-full mx-4 shadow-2xl border border-[#2a3942] text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-[#8696a0] text-sm mb-4">
          Este archivo no se puede previsualizar
        </p>
        <p className="text-[#e9edef] text-sm mb-6 truncate">{adjunto.nombre}</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#2a3942] hover:bg-[#3b4a54] text-[#e9edef] rounded-lg text-sm transition-colors"
          >
            Cerrar
          </button>
          <button
            onClick={handleDownload}
            className="px-4 py-2 bg-[#06cf9c] hover:bg-[#05b389] text-[#111b21] rounded-lg text-sm font-semibold transition-colors"
          >
            Descargar
          </button>
        </div>
      </div>
    </div>
  );
}
