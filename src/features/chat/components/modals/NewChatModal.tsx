"use client";

import { useState, useEffect, useMemo } from "react";
import { X } from "lucide-react";
import { getAvatarUrl } from "@/lib/media";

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
  userId?: number;
  esAdminGlobal?: boolean;
}

export function NewChatModal({
  abierto,
  usuarios = [],
  usuariosEnLinea = new Set(),
  onCrear,
  onCerrar,
  forzarGrupo = false,
  userId = 0,
  esAdminGlobal = false,
}: NewChatModalProps) {
  // ✅ TODOS LOS HOOKS VAN AQUÍ ARRIBA, SIN EXCEPCIÓN
  const [seleccionados, setSeleccionados] = useState<number[]>([]);
  const [nombreGrupo, setNombreGrupo] = useState("");
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    if (!abierto) {
      setSeleccionados([]);
      setNombreGrupo("");
      setBusqueda("");
    }
  }, [abierto]);

  // Blindaje defensivo SIEMPRE ejecutado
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

  const usuarioActual = listaUsuarios.find((u) => u.id === userId);
  const permisoActual = usuarioActual?.permiso_chat_admin ?? false;
  const mostrarAdmins = esAdminGlobal || permisoActual;

  const filtradosPorPermiso = useMemo(
    () =>
      filtrados
        .filter((u) => {
          const rol = u.rol?.toUpperCase();
          if (mostrarAdmins) return true;
          if (rol === "ADMIN") return false;
          return true;
        })
        .filter((u) => u.id !== userId),
    [filtrados, mostrarAdmins, userId],
  );

  const esGrupo = forzarGrupo || seleccionados.length > 1;

  const ORDEN_ROLES: Record<string, number> = {
    ADMIN: 0,
    SUPERVISOR: 1,
    EMPLEADO: 2,
    PRACTICANTE: 3,
  };

  const agrupados = useMemo(
    () =>
      filtradosPorPermiso.reduce(
        (acc, u) => {
          const rol = u.rol?.toUpperCase() || "SIN ROL";
          if (!acc[rol]) acc[rol] = [];
          acc[rol].push(u);
          return acc;
        },
        {} as Record<string, any[]>,
      ),
    [filtradosPorPermiso],
  );

  const rolesOrdenados = useMemo(
    () =>
      Object.keys(agrupados).sort(
        (a, b) => (ORDEN_ROLES[a] ?? 99) - (ORDEN_ROLES[b] ?? 99),
      ),
    [agrupados],
  );

  const etiquetaRol = (rol: string) => {
    const map: Record<string, string> = {
      ADMIN: "Administradores",
      SUPERVISOR: "Supervisores",
      EMPLEADO: "Empleados",
      PRACTICANTE: "Practicantes",
    };
    return map[rol] || rol;
  };

  const obtenerUsuarioSeleccionado = (id: number) =>
    listaUsuarios.find((x) => x.id === id);

  const toggleUsuario = (id: number) => {
    setSeleccionados((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  // ✅ EL RETURN CONDICIONAL VA AL FINAL, DESPUÉS DE TODOS LOS HOOKS
  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/50"
      onClick={onCerrar}
    >
      <div
        className="bg-white dark:bg-[#233138] rounded-xl w-full max-w-md max-h-[80vh] flex flex-col shadow-2xl border border-slate-200 dark:border-[#2a3942]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-[#2a3942]">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-[#e9edef]">
            {esGrupo ? "Nuevo grupo" : "Nueva conversación"}
          </h3>
          <button
            onClick={onCerrar}
            className="p-1 hover:bg-slate-200 dark:hover:bg-[#2a3942] rounded-full"
          >
            <X className="w-5 h-5 text-slate-500 dark:text-[#8696a0]" />
          </button>
        </div>

        {esGrupo && (
          <div className="p-3 border-b border-slate-200 dark:border-[#2a3942]">
            <input
              value={nombreGrupo}
              onChange={(e) => setNombreGrupo(e.target.value)}
              placeholder="Nombre del grupo"
              className="w-full bg-slate-100 dark:bg-[#2a3942] text-slate-800 dark:text-[#e9edef] rounded-lg px-3 py-2 text-sm outline-none placeholder:text-slate-500 dark:placeholder:text-[#8696a0]"
            />
          </div>
        )}

        <div className="p-3 border-b border-slate-200 dark:border-[#2a3942]">
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar usuario..."
            className="w-full bg-slate-100 dark:bg-[#2a3942] text-slate-800 dark:text-[#e9edef] rounded-lg px-3 py-2 text-sm outline-none placeholder:text-slate-500 dark:placeholder:text-[#8696a0]"
          />
        </div>

        {seleccionados.length > 0 && (
          <div className="flex gap-2 px-3 py-2 border-b border-[#2a3942] overflow-x-auto">
            {seleccionados.map((id) => {
              const u = obtenerUsuarioSeleccionado(id);
              return (
                <button
                  key={id}
                  onClick={() => toggleUsuario(id)}
                  className="flex items-center gap-1 bg-[#06cf9c]/20 text-[#06cf9c] text-xs px-2 py-1 rounded-full shrink-0"
                >
                  {u?.nombres?.split(" ")[0] || "Usuario"}{" "}
                  <X className="w-3 h-3" />
                </button>
              );
            })}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
          {rolesOrdenados.length === 0 ? (
            <div className="text-center py-8 text-slate-500 dark:text-[#8696a0] text-sm">
              No se encontraron usuarios disponibles
            </div>
          ) : (
            rolesOrdenados.map((rol) => (
              <div key={rol}>
                <p className="text-[10px] uppercase tracking-widest text-[#06cf9c] font-semibold px-3 py-2">
                  {etiquetaRol(rol)}
                </p>
                {agrupados[rol]?.map((u: any) => (
                  <button
                    key={u.id}
                    onClick={() => toggleUsuario(u.id)}
                    className={`flex items-center gap-3 w-full p-2.5 rounded-lg transition-colors ${
                      seleccionados.includes(u.id)
                        ? "bg-[#06cf9c]/10"
                        : "hover:bg-slate-100 dark:hover:bg-[#2a3942]"
                    }`}
                  >
                    <div className="relative shrink-0">
                      {u.url_foto_perfil ? (
                        <img
                          src={getAvatarUrl(u.url_foto_perfil) ?? undefined}
                          alt=""
                          className="w-10 h-10 rounded-full object-cover bg-slate-200 dark:bg-[#2a3942]"
                          onError={(e) =>
                            (e.currentTarget.style.display = "none")
                          }
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-[#2a3942] flex items-center justify-center text-slate-500 dark:text-[#8696a0] font-semibold">
                          {u.nombres?.charAt(0)?.toUpperCase() || "?"}
                        </div>
                      )}
                      {usuariosEnLinea.has(u.id) && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[#233138]" />
                      )}
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <p className="text-sm text-slate-800 dark:text-[#e9edef] truncate">
                        {u.nombres || ""} {u.apellidos || ""}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-[#8696a0] truncate">
                        {u.tipo_empleado || u.rol || "Sin rol"}
                      </p>
                    </div>
                    {seleccionados.includes(u.id) && (
                      <span className="text-[#06cf9c] text-sm">✓</span>
                    )}
                  </button>
                ))}
              </div>
            ))
          )}
        </div>

        <div className="p-3 border-t border-slate-200 dark:border-[#2a3942]">
          <button
            disabled={seleccionados.length === 0}
            onClick={() =>
              onCrear(seleccionados, esGrupo ? nombreGrupo : undefined)
            }
            className="w-full py-2.5 bg-[#06cf9c] hover:bg-[#05b389] disabled:bg-slate-200 dark:disabled:bg-[#2a3942] disabled:text-slate-500 dark:disabled:text-[#8696a0] text-[#111b21] rounded-lg text-sm font-semibold transition-colors"
          >
            {esGrupo ? `Crear grupo (${seleccionados.length})` : "Iniciar chat"}
          </button>
        </div>
      </div>
    </div>
  );
}
