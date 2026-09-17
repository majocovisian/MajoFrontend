"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { X, Check, Search, Users, Camera, ArrowLeft } from "lucide-react";
import { getAvatarUrl, getInitialsFromNombreApellido } from "@/lib/media";
import { ordenarPorRol } from "../../utils/rolOrder";

interface NewGroupModalProps {
  abierto: boolean;
  usuarios: any[];
  usuariosEnLinea: Set<number>;
  onCrear: (
    participantes: number[],
    nombre?: string,
    url_avatar?: string,
  ) => Promise<void> | void;
  onCerrar: () => void;
  userId?: number;
}

type Paso = "seleccion" | "detalles";

// Creación de grupo al estilo WhatsApp: primero elegís a varios
// participantes (selección múltiple), después ponés nombre/foto del grupo.
export function NewGroupModal({
  abierto,
  usuarios = [],
  usuariosEnLinea = new Set(),
  onCrear,
  onCerrar,
  userId = 0,
}: NewGroupModalProps) {
  const [paso, setPaso] = useState<Paso>("seleccion");
  const [seleccionados, setSeleccionados] = useState<Set<number>>(new Set());
  const [busqueda, setBusqueda] = useState("");
  const [nombreGrupo, setNombreGrupo] = useState("");
  const [archivoAvatar, setArchivoAvatar] = useState<File | null>(null);
  const [previewAvatar, setPreviewAvatar] = useState<string | null>(null);
  const [creando, setCreando] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!abierto) {
      setPaso("seleccion");
      setSeleccionados(new Set());
      setBusqueda("");
      setNombreGrupo("");
      setArchivoAvatar(null);
      if (previewAvatar) URL.revokeObjectURL(previewAvatar);
      setPreviewAvatar(null);
      setCreando(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto]);

  const listaUsuarios = Array.isArray(usuarios) ? usuarios : [];

  const filtrados = useMemo(
    () =>
      ordenarPorRol(
        listaUsuarios
          .filter((u) => u.id !== userId)
          .filter((u) =>
            `${u.nombres || ""} ${u.apellidos || ""}`
              .toLowerCase()
              .includes(busqueda.toLowerCase()),
          ),
      ),
    [listaUsuarios, busqueda, userId],
  );

  const miembrosSeleccionados = useMemo(
    () => listaUsuarios.filter((u) => seleccionados.has(u.id)),
    [listaUsuarios, seleccionados],
  );

  const toggleSeleccion = (id: number) => {
    setSeleccionados((prev) => {
      const copia = new Set(prev);
      if (copia.has(id)) copia.delete(id);
      else copia.add(id);
      return copia;
    });
  };

  const handleElegirAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewAvatar) URL.revokeObjectURL(previewAvatar);
    setArchivoAvatar(file);
    setPreviewAvatar(URL.createObjectURL(file));
    e.target.value = "";
  };

  const handleCrear = async () => {
    const nombre = nombreGrupo.trim();
    if (!nombre || seleccionados.size === 0 || creando) return;

    setCreando(true);
    try {
      let urlAvatar: string | undefined;
      if (archivoAvatar) {
        const { chatService } = await import("../../services/chat.service");
        const subido = await chatService.subirArchivo(archivoAvatar);
        urlAvatar = subido.url;
      }
      await onCrear(Array.from(seleccionados), nombre, urlAvatar);
    } catch (error) {
      console.error("Error creando grupo:", error);
      alert("No se pudo crear el grupo. Inténtalo de nuevo.");
    } finally {
      setCreando(false);
    }
  };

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
            {paso === "detalles" ? (
              <button
                onClick={() => setPaso("seleccion")}
                className="p-1 -ml-1 hover:bg-gray-100 dark:hover:bg-[#1e293b] rounded-full transition-colors text-gray-500 dark:text-gray-400"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <Users className="w-5 h-5 text-[#004a99] dark:text-blue-400" />
              </div>
            )}
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {paso === "seleccion" ? "Nuevo grupo" : "Datos del grupo"}
            </h3>
          </div>
          <button
            onClick={onCerrar}
            className="p-2 hover:bg-gray-100 dark:hover:bg-[#1e293b] rounded-full transition-colors text-gray-500 dark:text-gray-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {paso === "seleccion" ? (
          <>
            {/* Buscador */}
            <div className="p-4 border-b border-gray-200 dark:border-[#1e293b]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  key="input-busqueda-grupo"
                  value={busqueda ?? ""}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar usuario..."
                  className="w-full bg-gray-50 dark:bg-[#1e293b] border border-gray-200 dark:border-[#334155] rounded-lg pl-10 pr-4 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#004a99] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#004a99]/10 placeholder:text-gray-400 transition-all"
                />
              </div>
              {seleccionados.size > 0 && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 font-medium">
                  {seleccionados.size} seleccionado
                  {seleccionados.size === 1 ? "" : "s"}
                </p>
              )}
            </div>

            {/* Lista de Usuarios (Selección Múltiple) */}
            <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
              {filtrados.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400 text-sm gap-2">
                  <Users className="w-8 h-8 opacity-20" />
                  <span>No se encontraron usuarios disponibles</span>
                </div>
              ) : (
                <div className="space-y-1">
                  {filtrados.map((u: any) => {
                    const isSelected = seleccionados.has(u.id);
                    return (
                      <button
                        key={u.id}
                        onClick={() => toggleSeleccion(u.id)}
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
                              className="w-10 h-10 rounded-full object-cover bg-gray-200 dark:bg-[#334155]"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                                e.currentTarget.nextElementSibling?.classList.remove(
                                  "hidden",
                                );
                              }}
                            />
                          )}
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold bg-gray-200 dark:bg-[#334155] text-gray-500 dark:text-gray-400 ${u.url_foto_perfil ? "hidden" : ""}`}
                          >
                            {getInitialsFromNombreApellido(
                              u.nombres,
                              u.apellidos,
                            )}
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
                  })}
                </div>
              )}
            </div>

            {/* Botón Siguiente */}
            <div className="p-4 border-t border-gray-200 dark:border-[#1e293b] bg-gray-50 dark:bg-[#0f172a]/50 rounded-b-xl">
              <button
                disabled={seleccionados.size === 0}
                onClick={() => setPaso("detalles")}
                className="w-full py-3 bg-[#004a99] hover:bg-[#003a7a] disabled:bg-gray-300 dark:disabled:bg-[#1e293b] disabled:text-gray-500 dark:disabled:text-gray-600 text-white rounded-lg text-sm font-bold transition-all shadow-sm disabled:shadow-none transform active:scale-[0.98]"
              >
                Siguiente
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
              {/* Foto y nombre del grupo */}
              <div className="flex items-center gap-4 mb-5">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="relative shrink-0 w-16 h-16 rounded-full bg-gray-100 dark:bg-[#1e293b] border border-dashed border-gray-300 dark:border-[#334155] flex items-center justify-center overflow-hidden group"
                  title="Elegir foto del grupo"
                >
                  {previewAvatar ? (
                    <img
                      src={previewAvatar}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Camera className="w-6 h-6 text-gray-400 dark:text-gray-500" />
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Camera className="w-5 h-5 text-white" />
                  </div>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleElegirAvatar}
                />
                <input
                  key="input-nombre-grupo"
                  value={nombreGrupo ?? ""}
                  onChange={(e) => setNombreGrupo(e.target.value)}
                  placeholder="Nombre del grupo"
                  maxLength={80}
                  autoFocus
                  className="flex-1 bg-gray-50 dark:bg-[#1e293b] border border-gray-200 dark:border-[#334155] rounded-lg px-4 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#004a99] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#004a99]/10 placeholder:text-gray-400 transition-all"
                />
              </div>

              {/* Miembros elegidos */}
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">
                Participantes: {miembrosSeleccionados.length}
              </p>
              <div className="flex flex-wrap gap-2">
                {miembrosSeleccionados.map((u) => (
                  <span
                    key={u.id}
                    className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-900/20 text-[#004a99] dark:text-blue-300 text-xs font-medium pl-1 pr-2 py-1 rounded-full"
                  >
                    {u.url_foto_perfil && (
                      <img
                        src={getAvatarUrl(u.url_foto_perfil) ?? undefined}
                        alt=""
                        className="w-5 h-5 rounded-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          e.currentTarget.nextElementSibling?.classList.remove(
                            "hidden",
                          );
                        }}
                      />
                    )}
                    <span
                      className={`w-5 h-5 rounded-full bg-[#004a99] dark:bg-blue-700 text-white flex items-center justify-center text-[10px] font-bold ${u.url_foto_perfil ? "hidden" : ""}`}
                    >
                      {getInitialsFromNombreApellido(u.nombres, u.apellidos)}
                    </span>
                    {u.nombres || u.apellidos
                      ? `${u.nombres || ""} ${u.apellidos || ""}`.trim()
                      : "Usuario"}
                    <button
                      onClick={() => toggleSeleccion(u.id)}
                      className="hover:text-red-500 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Botón Crear */}
            <div className="p-4 border-t border-gray-200 dark:border-[#1e293b] bg-gray-50 dark:bg-[#0f172a]/50 rounded-b-xl">
              <button
                disabled={
                  !nombreGrupo.trim() || seleccionados.size === 0 || creando
                }
                onClick={handleCrear}
                className="w-full py-3 bg-[#004a99] hover:bg-[#003a7a] disabled:bg-gray-300 dark:disabled:bg-[#1e293b] disabled:text-gray-500 dark:disabled:text-gray-600 text-white rounded-lg text-sm font-bold transition-all shadow-sm disabled:shadow-none transform active:scale-[0.98]"
              >
                {creando ? "Creando..." : "Crear grupo"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
