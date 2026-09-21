"use client";

import { useState, useEffect, useMemo } from "react";
import { X, Check, Search, MessageSquare } from "lucide-react";
import { getAvatarUrl, getInitialsFromNombreApellido } from "@/lib/media";
import { ordenarPorRol } from "../../utils/rolOrder";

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
  userId?: number;
  esAdminGlobal?: boolean;
  /** Permiso del usuario ACTUAL para hablarle al admin. Se pasa como prop
   * (en vez de leerlo del snapshot de `usuarios`) porque viene de
   * chat.tienePermisoAdmin, que useChat mantiene sincronizado en vivo por
   * socket (evento permiso_admin_actualizado) - así si te lo otorgan/quitan
   * mientras la modal está abierta, se refleja al toque. */
  tienePermisoAdmin?: boolean;
}

export function NewChatModal({
  abierto,
  usuarios = [],
  usuariosEnLinea = new Set(),
  onCrear,
  onCerrar,
  userId = 0,
  esAdminGlobal = false,
  tienePermisoAdmin = false,
}: NewChatModalProps) {
  // ✅ SELECCIÓN ÚNICA: Usamos un solo ID en lugar de un array
  const [seleccionadoId, setSeleccionadoId] = useState<number | null>(null);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    if (!abierto) {
      setSeleccionadoId(null);
      setBusqueda("");
    }
  }, [abierto]);

  const listaUsuarios = Array.isArray(usuarios) ? usuarios : [];

  const filtrados = useMemo(
    () =>
      listaUsuarios.filter((u) =>
        `${u.nombres || ""} ${u.apellidos || ""}`
          .toLowerCase()
          .includes(busqueda.toLowerCase()),
      ),
    [listaUsuarios, busqueda],
  );

  const mostrarAdmins = esAdminGlobal || tienePermisoAdmin;

  // Filtramos admins si no tenemos permiso, excluimos al usuario actual y
  // ordenamos Admin > Supervisor > Empleado > Practicante.
  const usuariosDisponibles = useMemo(
    () =>
      ordenarPorRol(
        filtrados
          .filter((u) => {
            const rol = u.rol?.toUpperCase();
            if (mostrarAdmins) return true;
            if (rol === "ADMIN") return false;
            return true;
          })
          .filter((u) => u.id !== userId),
      ),
    [filtrados, mostrarAdmins, userId],
  );

  const handleSeleccionar = (id: number) => {
    // ✅ LÓGICA DE SELECCIÓN ÚNICA: Si ya está seleccionado, lo deseleccionamos.
    // Si es otro, reemplazamos la selección anterior.
    setSeleccionadoId((prev) => (prev === id ? null : id));
  };

  const usuarioSeleccionado = listaUsuarios.find(
    (u) => u.id === seleccionadoId,
  );

  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/60 p-4 text-base font-sans"
      onClick={onCerrar}
    >
      <div
        className="bg-white dark:bg-[#0f172a] rounded-xl w-full max-w-md max-h-[80vh] flex flex-col shadow-2xl border border-gray-200 dark:border-[#1e293b] animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-[#1e293b]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <MessageSquare className="w-5 h-5 text-[#004a99] dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Nueva conversación
            </h3>
          </div>
          <button
            onClick={onCerrar}
            className="p-2 hover:bg-gray-100 dark:hover:bg-[#1e293b] rounded-full transition-colors text-gray-500 dark:text-gray-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Buscador */}
        <div className="p-4 border-b border-gray-200 dark:border-[#1e293b]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={busqueda ?? ""}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar usuario..."
              className="w-full bg-gray-50 dark:bg-[#1e293b] border border-gray-200 dark:border-[#334155] rounded-lg pl-10 pr-4 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#004a99] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#004a99]/10 placeholder:text-gray-400 transition-all"
            />
          </div>
        </div>

        {/* Lista de Usuarios (Selección Única) */}
        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
          {usuariosDisponibles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400 text-sm gap-2">
              <MessageSquare className="w-8 h-8 opacity-20" />
              <span>No se encontraron usuarios disponibles</span>
            </div>
          ) : (
            <div className="space-y-1">
              {usuariosDisponibles.map((u: any) => {
                const isSelected = seleccionadoId === u.id;
                return (
                  <button
                    key={u.id}
                    onClick={() => handleSeleccionar(u.id)}
                    className={`flex items-center gap-3 w-full p-3 rounded-lg transition-all group ${
                      isSelected
                        ? "bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800/30"
                        : "hover:bg-gray-50 dark:hover:bg-[#1e293b]/50 border border-transparent"
                    }`}
                  >
                    <div className="relative shrink-0">
                      {u.url_foto_perfil && (
                        <img
                          src={getAvatarUrl(u.url_foto_perfil) ?? undefined}
                          alt=""
                          className={`w-10 h-10 rounded-full object-cover ${
                            isSelected
                              ? "ring-2 ring-[#004a99] dark:ring-blue-500 ring-offset-2 dark:ring-offset-[#0f172a]"
                              : "bg-gray-200 dark:bg-[#334155]"
                          }`}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            e.currentTarget.nextElementSibling?.classList.remove(
                              "hidden",
                            );
                          }}
                        />
                      )}
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                          isSelected
                            ? "bg-[#004a99] text-white ring-2 ring-[#004a99] dark:ring-blue-500 ring-offset-2 dark:ring-offset-[#0f172a]"
                            : "bg-gray-200 dark:bg-[#334155] text-gray-500 dark:text-gray-400"
                        } ${u.url_foto_perfil ? "hidden" : ""}`}
                      >
                        {getInitialsFromNombreApellido(u.nombres, u.apellidos)}
                      </div>
                      {usuariosEnLinea.has(u.id) && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-[#0f172a]" />
                      )}
                    </div>

                    <div className="flex-1 text-left min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {u.nombres || ""} {u.apellidos || ""}
                      </p>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
                        {u.tipo_empleado || u.rol || "Sin rol"}
                      </p>
                    </div>

                    {/* Indicador de Selección Única */}
                    {isSelected && (
                      <div className="shrink-0 w-5 h-5 rounded-full bg-[#004a99] dark:bg-blue-600 flex items-center justify-center shadow-sm">
                        <Check className="w-3.5 h-3.5 text-white" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Botón de Acción */}
        <div className="p-4 border-t border-gray-200 dark:border-[#1e293b] bg-gray-50 dark:bg-[#0f172a]/50 rounded-b-xl">
          <button
            disabled={!seleccionadoId}
            onClick={() => seleccionadoId && onCrear([seleccionadoId])}
            className="w-full py-3 bg-[#004a99] hover:bg-[#003a7a] disabled:bg-gray-300 dark:disabled:bg-[#1e293b] disabled:text-gray-500 dark:disabled:text-gray-600 text-white rounded-lg text-sm font-bold transition-all shadow-sm disabled:shadow-none transform active:scale-[0.98] flex items-center justify-center gap-2"
          >
            Iniciar conversación
          </button>
        </div>
      </div>
    </div>
  );
}
