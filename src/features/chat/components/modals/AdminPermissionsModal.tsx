"use client";

import { useState, useEffect, useCallback } from "react";
import { X, ShieldCheck, Search } from "lucide-react";
import { chatService } from "../../services/chat.service";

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
      const response = await chatService.obtenerUsuarios();
      const data = Array.isArray(response) ? response : [];
      setUsuarios(data);
    } catch (error) {
      console.error("Error cargando usuarios para permisos:", error);
      setUsuarios([]);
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
    } catch (error: any) {
      console.error("Error actualizando permiso:", error);

      setUsuarios((prev) =>
        prev.map((u) =>
          u.id === usuario.id ? { ...u, permiso_chat_admin: !nuevoEstado } : u,
        ),
      );

      alert("Error al actualizar el permiso. Inténtalo de nuevo.");
    }
  };

  if (!abierto) return null;

  const usuariosFiltrados = usuarios.filter((u) => {
    const nombre = `${u.nombres} ${u.apellidos}`.toLowerCase();
    return nombre.includes(busqueda.toLowerCase());
  });

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 text-base font-sans"
      onClick={onCerrar}
    >
      <div
        className="bg-white dark:bg-[#0f172a] rounded-xl shadow-2xl w-full max-w-2xl border border-gray-200 dark:border-[#1e293b] flex flex-col max-h-[80vh] animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-[#1e293b]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <ShieldCheck className="w-5 h-5 text-[#004a99] dark:text-blue-400" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Permisos de Acceso al Administrador
            </h2>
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
              type="text"
              value={busqueda ?? ""}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar empleado o practicante..."
              className="w-full bg-gray-50 dark:bg-[#1e293b] border border-gray-200 dark:border-[#334155] rounded-lg pl-10 pr-4 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#004a99] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#004a99]/10 dark:focus:ring-blue-500/10 placeholder:text-gray-400 transition-all"
            />
          </div>
        </div>

        {/* Lista de Usuarios */}
        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
          {cargando ? (
            <div className="flex items-center justify-center h-32 text-gray-500 dark:text-gray-400 text-sm font-medium">
              Cargando usuarios...
            </div>
          ) : usuariosFiltrados.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-gray-500 dark:text-gray-400 text-sm gap-2">
              <span>No se encontraron usuarios</span>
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
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-[#1e293b]/50 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#004a99] dark:bg-blue-700 flex items-center justify-center text-white font-bold text-sm shrink-0">
                        {nombre.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-gray-900 dark:text-white text-sm font-semibold truncate">
                          {nombre}
                        </p>
                        <p className="text-gray-500 dark:text-gray-400 text-xs font-medium">
                          {rol}
                        </p>
                      </div>
                    </div>

                    <label className="flex items-center gap-3 cursor-pointer select-none">
                      <span
                        className={`text-xs font-bold px-2 py-1 rounded-md transition-colors ${
                          tienePermiso
                            ? "bg-blue-50 dark:bg-blue-900/20 text-[#004a99] dark:text-blue-400"
                            : "bg-gray-100 dark:bg-[#1e293b] text-gray-500 dark:text-gray-400"
                        }`}
                      >
                        {tienePermiso ? "Con acceso" : "Sin acceso"}
                      </span>

                      {/* Toggle Switch Azul Corporativo */}
                      <div className="relative inline-block w-11 h-6 align-middle">
                        <input
                          type="checkbox"
                          checked={tienePermiso}
                          onChange={(e) => handleToggle(u, e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 dark:bg-[#334155] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#004a99]"></div>
                      </div>
                    </label>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Informativo */}
        <div className="p-4 border-t border-gray-200 dark:border-[#1e293b] bg-gray-50 dark:bg-[#0f172a]/50 rounded-b-xl">
          <p className="text-xs text-gray-500 dark:text-gray-400 text-center font-medium">
            Al desmarcar a un usuario, el chat con el administrador se ocultará
            inmediatamente de su lista.
          </p>
        </div>
      </div>
    </div>
  );
}
