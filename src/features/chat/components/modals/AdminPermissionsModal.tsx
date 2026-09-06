"use client";

import { useState, useEffect, useCallback } from "react";
import { X, ShieldCheck } from "lucide-react";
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
      const response = await chatService.obtenerUsuarios(); // O la ruta específica de admin

      // ✅ BLINDAJE: Asegurar que siempre trabajamos con un array
      const data = Array.isArray(response) ? response : [];

      console.log(
        "[DEBUG ADMIN] Tipo respuesta:",
        typeof response,
        "Es Array:",
        Array.isArray(response),
      );
      console.log("[DEBUG ADMIN] Contenido:", response);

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
      // 1. Actualar en backend
      await chatService.cambiarPermisoChatAdmin(usuario.id, nuevoEstado);

      // 2. Actualizar estado local del modal (para que se vea el cambio inmediatamente)
      setUsuarios((prev) =>
        prev.map((u) =>
          u.id === usuario.id ? { ...u, permiso_chat_admin: nuevoEstado } : u,
        ),
      );

      // 3. Notificar al padre para que recargue datos si es necesario
      onPermisoCambiado(usuario.id, nuevoEstado);
    } catch (error: any) {
      console.error("Error actualizando permiso:", error);

      // Revertir el cambio visual si falló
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
                        className={`text-xs font-medium ${
                          tienePermiso ? "text-[#06cf9c]" : "text-[#8696a0]"
                        }`}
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
