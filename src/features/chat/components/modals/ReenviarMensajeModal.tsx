"use client";

import { useState, useEffect, useMemo } from "react";
import { X, Check, Search, Send } from "lucide-react";
import { BACKEND_URL } from "@/lib/config";
import type { Conversacion, Mensaje } from "../../types/chat.types";

interface ReenviarMensajeModalProps {
  abierto: boolean;
  mensaje: Mensaje | null;
  conversaciones: Conversacion[];
  onReenviar: (idsConversaciones: number[]) => void;
  onCerrar: () => void;
}

// Reenvía copiando texto + adjuntos del mensaje original a una o varias
// conversaciones elegidas (selección múltiple, estilo NewGroupModal).
export function ReenviarMensajeModal({
  abierto,
  mensaje,
  conversaciones,
  onReenviar,
  onCerrar,
}: ReenviarMensajeModalProps) {
  const [seleccionados, setSeleccionados] = useState<Set<number>>(new Set());
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    if (!abierto) {
      setSeleccionados(new Set());
      setBusqueda("");
    }
  }, [abierto]);

  const listaConversaciones = Array.isArray(conversaciones)
    ? conversaciones
    : [];

  const filtradas = useMemo(
    () =>
      listaConversaciones.filter((c) =>
        (c.nombre || "Conversación")
          .toLowerCase()
          .includes(busqueda.toLowerCase()),
      ),
    [listaConversaciones, busqueda],
  );

  const toggleSeleccion = (id: number) => {
    setSeleccionados((prev) => {
      const copia = new Set(prev);
      if (copia.has(id)) copia.delete(id);
      else copia.add(id);
      return copia;
    });
  };

  const handleReenviar = () => {
    if (seleccionados.size === 0) return;
    onReenviar(Array.from(seleccionados));
  };

  if (!abierto || !mensaje) return null;

  const previewTexto = mensaje.texto?.trim()
    ? mensaje.texto
    : mensaje.adjuntos?.length
      ? `📎 ${
          mensaje.adjuntos.length > 1
            ? `${mensaje.adjuntos.length} archivos`
            : mensaje.adjuntos[0].nombre
        }`
      : "Mensaje";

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
              <Send className="w-5 h-5 text-[#004a99] dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Reenviar mensaje
            </h3>
          </div>
          <button
            onClick={onCerrar}
            className="p-2 hover:bg-gray-100 dark:hover:bg-[#1e293b] rounded-full transition-colors text-gray-500 dark:text-gray-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Vista previa del mensaje */}
        <div className="px-5 py-3 border-b border-gray-200 dark:border-[#1e293b] bg-gray-50 dark:bg-[#1e293b]/40">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium">
            Mensaje a reenviar
          </p>
          <p className="text-sm text-gray-800 dark:text-gray-200 truncate">
            {previewTexto}
          </p>
        </div>

        {/* Buscador */}
        <div className="p-4 border-b border-gray-200 dark:border-[#1e293b]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={busqueda ?? ""}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar conversación..."
              className="w-full bg-gray-50 dark:bg-[#1e293b] border border-gray-200 dark:border-[#334155] rounded-lg pl-10 pr-4 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#004a99] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#004a99]/10 placeholder:text-gray-400 transition-all"
            />
          </div>
          {seleccionados.size > 0 && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 font-medium">
              {seleccionados.size} seleccionada
              {seleccionados.size === 1 ? "" : "s"}
            </p>
          )}
        </div>

        {/* Lista de conversaciones (selección múltiple) */}
        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
          {filtradas.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400 text-sm gap-2">
              <Send className="w-8 h-8 opacity-20" />
              <span>No se encontraron conversaciones</span>
            </div>
          ) : (
            <div className="space-y-1">
              {filtradas.map((c) => {
                const isSelected = seleccionados.has(c.id);
                const nombre = c.nombre || "Conversación";
                const foto = c.url_foto || c.url_avatar;
                const fotoUrl = foto
                  ? foto.startsWith("http")
                    ? foto
                    : `${BACKEND_URL}${foto}`
                  : null;

                return (
                  <button
                    key={c.id}
                    onClick={() => toggleSeleccion(c.id)}
                    className={`flex items-center gap-3 w-full p-3 rounded-lg transition-all group ${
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
                        className={`w-10 h-10 rounded-full bg-[#004a99] dark:bg-blue-700 flex items-center justify-center text-white text-sm font-bold ${
                          fotoUrl ? "hidden" : ""
                        }`}
                      >
                        {nombre.charAt(0).toUpperCase()}
                      </div>
                    </div>

                    <div className="flex-1 text-left min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {nombre}
                      </p>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
                        {c.tipo === "grupo" ? "Grupo" : "Chat directo"}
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

        {/* Botón de acción */}
        <div className="p-4 border-t border-gray-200 dark:border-[#1e293b] bg-gray-50 dark:bg-[#0f172a]/50 rounded-b-xl">
          <button
            disabled={seleccionados.size === 0}
            onClick={handleReenviar}
            className="w-full py-3 bg-[#004a99] hover:bg-[#003a7a] disabled:bg-gray-300 dark:disabled:bg-[#1e293b] disabled:text-gray-500 dark:disabled:text-gray-600 text-white rounded-lg text-sm font-bold transition-all shadow-sm disabled:shadow-none transform active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            {seleccionados.size > 0
              ? `Reenviar (${seleccionados.size})`
              : "Reenviar"}
          </button>
        </div>
      </div>
    </div>
  );
}
