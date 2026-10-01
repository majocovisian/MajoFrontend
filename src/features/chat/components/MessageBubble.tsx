"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import DOMPurify from "dompurify";
import { format } from "date-fns";
import twemoji from "twemoji";
import {
  Reply,
  Pencil,
  Trash2,
  Pin,
  ChevronDown,
  Copy,
  Share2,
  CheckCheck,
  Download,
} from "lucide-react";
import type { Mensaje, Adjunto } from "../types/chat.types";
import { AudioPlayer } from "./AudioPlayer";
import { getIconoTipo, formatFileSize } from "../hooks/Attachmentdisplay";
import { getAvatarUrl } from "@/lib/media";
import { BACKEND_URL } from "@/lib/config"; // ✅ NUEVO: Importamos la URL centralizada

const parseEmoji = (text: string) =>
  twemoji.parse(text, {
    folder: "svg",
    ext: ".svg",
    className: "inline w-4 h-4 align-middle",
  });

interface MessageBubbleProps {
  mensaje: Mensaje;
  esPropio: boolean;
  esAdmin: boolean;
  userId: number;
  onResponder: (m: Mensaje) => void;
  onStartEdit: (id: number, t: string) => void;
  onBorrar: (id: number, p: boolean) => void;
  onFijar: (id: number, f: boolean) => void;
  onToggleReaccion: (id: number, e: string, y: boolean) => void;
  onPreviewImage: (url: string) => void;
  onPreviewFile: (a: Adjunto) => void;
  onCopiar: (texto: string) => void;
  onReenviar: (m: Mensaje) => void;
  onIrAMensajeOriginal: (id: number) => void;
}

export function MessageBubble({
  mensaje,
  esPropio,
  esAdmin,
  userId,
  onResponder,
  onStartEdit,
  onBorrar,
  onFijar,
  onToggleReaccion,
  onPreviewImage,
  onPreviewFile,
  onCopiar,
  onReenviar,
  onIrAMensajeOriginal,
}: MessageBubbleProps) {
  const [mostrarMenu, setMostrarMenu] = useState(false);
  const [menuPos, setMenuPos] = useState<Record<string, number | undefined>>(
    {},
  );
  const menuRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        !(dropdownRef.current && dropdownRef.current.contains(target))
      ) {
        setMostrarMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const hora = format(new Date(mensaje.creado_en), "HH:mm");
  const textoLimpio = DOMPurify.sanitize(mensaje.texto ?? "");

  const reaccionesAgrupadas = (mensaje.reacciones ?? []).reduce(
    (acc, r) => {
      acc[r.emoji] = [...(acc[r.emoji] ?? []), r.id_empleado];
      return acc;
    },
    {} as Record<string, number[]>,
  );

  const respuestaEliminada = mensaje.respuesta_original_eliminada === true;
  const fotoRemitente =
    mensaje.remitente?.usuario_detalle?.url_foto_perfil ?? undefined;

  const MENU_WIDTH = 240;
  // Estimado (el menú más largo trae Responder/Copiar/Reenviar/Fijar/Editar/
  // Eliminar) - solo se usa para no dejar que se salga de la pantalla al
  // calcular hacia dónde abrir, no hace falta ser exacto.
  const MENU_ALTO_ESTIMADO = 320;
  const MARGEN = 8;

  const calcularPosicion = (rect: DOMRect) => {
    let left = esPropio ? rect.left - MENU_WIDTH : undefined;
    let right = !esPropio
      ? window.innerWidth - rect.right - MENU_WIDTH
      : undefined;

    if (left !== undefined) {
      left = Math.max(
        MARGEN,
        Math.min(left, window.innerWidth - MENU_WIDTH - MARGEN),
      );
    }
    if (right !== undefined) {
      right = Math.max(
        MARGEN,
        Math.min(right, window.innerWidth - MENU_WIDTH - MARGEN),
      );
    }

    const espacioAbajo = window.innerHeight - rect.bottom;
    const abreHaciaAbajo =
      espacioAbajo >= MENU_ALTO_ESTIMADO || espacioAbajo >= rect.top;

    if (abreHaciaAbajo) {
      const topMax = window.innerHeight - MENU_ALTO_ESTIMADO - MARGEN;
      const top = Math.max(MARGEN, Math.min(rect.bottom + MARGEN, topMax));
      return { top, left, right };
    }

    const bottomMax = window.innerHeight - MENU_ALTO_ESTIMADO - MARGEN;
    const bottom = Math.max(
      MARGEN,
      Math.min(window.innerHeight - rect.top + MARGEN, bottomMax),
    );
    return { bottom, left, right };
  };

  const toggleMenu = () => {
    if (!mostrarMenu && bubbleRef.current) {
      setMenuPos(calcularPosicion(bubbleRef.current.getBoundingClientRect()));
    }
    setMostrarMenu(!mostrarMenu);
  };

  // Mientras el menú está abierto: si el usuario scrollea la lista de
  // mensajes, lo seguimos re-posicionando para que se mantenga pegado al
  // mensaje (en vez de quedarse flotando en su posición original); y si el
  // mensaje se sale por completo de la pantalla, ya no tiene a qué estar
  // "pegado" así que cerramos el menú en vez de dejarlo huérfano.
  useEffect(() => {
    if (!mostrarMenu) return;

    const actualizarPosicion = () => {
      if (!bubbleRef.current) return;
      const rect = bubbleRef.current.getBoundingClientRect();
      const fueraDeVista = rect.bottom <= 0 || rect.top >= window.innerHeight;
      if (fueraDeVista) {
        setMostrarMenu(false);
        return;
      }
      setMenuPos(calcularPosicion(rect));
    };

    // capture:true porque el evento "scroll" de un div interno no hace
    // bubbling, pero sí se puede escuchar en la fase de captura desde un
    // ancestro (acá, document) sin necesitar una ref al contenedor scrolleable.
    document.addEventListener("scroll", actualizarPosicion, true);
    window.addEventListener("resize", actualizarPosicion);
    return () => {
      document.removeEventListener("scroll", actualizarPosicion, true);
      window.removeEventListener("resize", actualizarPosicion);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mostrarMenu, esPropio]);

  // ✅ Función simplificada usando BACKEND_URL (sin hardcodeo)
  const getFullUrl = (path: string) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    return `${BACKEND_URL}${path}`;
  };

  const esDocumentoOffice = (tipo: string) =>
    tipo.includes("word") ||
    tipo.includes("document") ||
    tipo.includes("excel") ||
    tipo.includes("sheet") ||
    tipo.includes("powerpoint") ||
    tipo.includes("presentation");

  const getUrlVisor = (adj: Adjunto) => {
    const fullUrl = getFullUrl(adj.url);
    if (esDocumentoOffice(adj.tipo)) {
      return `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(fullUrl)}`;
    }
    return fullUrl;
  };

  const handleDescargar = async (e: React.MouseEvent, adj: Adjunto) => {
    e.stopPropagation();
    try {
      const res = await fetch(getFullUrl(adj.url));
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = adj.nombre;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error al descargar archivo:", err);
    }
  };

  // ✅ ESTILOS DE BURBUJA CON SOMBRA INTEGRADA (DROP-SHADOW)
  const estilosBurbuja = esPropio
    ? "bg-[#004a99] dark:bg-[#003a7a] text-white rounded-tr-none [filter:drop-shadow(0_4px_6px_rgba(0,74,153,0.25))]"
    : "bg-white dark:bg-[#1e293b] text-gray-900 dark:text-gray-100 rounded-tl-none border border-gray-100 dark:border-[#334155] [filter:drop-shadow(0_4px_6px_rgba(0,0,0,0.08))]";

  const colorColaPropia = "border-l-[#004a99] dark:border-l-[#003a7a]";
  const colorColaOtro = "border-r-white dark:border-r-[#1e293b]";

  const colorNombre = "text-[#004a99] dark:text-blue-400";
  const colorRespuesta =
    "border-[#004a99] dark:border-blue-500 bg-blue-50/50 dark:bg-blue-900/20";
  const colorTextoRespuesta = "text-[#004a99] dark:text-blue-400 font-semibold";

  // ✅ METADATOS: Color adaptativo según si es propio o ajeno
  const colorMeta = esPropio
    ? "text-white/70 dark:text-gray-300"
    : "text-gray-500 dark:text-gray-400";

  const colorCheck = "text-white dark:text-blue-300";

  if (mensaje.anulado) {
    return (
      <div
        className={`flex ${esPropio ? "justify-end" : "justify-start"} mb-2`}
      >
        <div
          className={`rounded-lg px-4 py-2 max-w-[70%] text-base italic flex items-center gap-2 ${esPropio
              ? "bg-gray-300/50 dark:bg-[#1e293b]/50 text-gray-500"
              : "bg-gray-100 dark:bg-[#1e293b]/30 text-gray-500"
            }`}
        >
          <span className="text-sm">🚫</span>
          <span>Mensaje no disponible</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex ${esPropio ? "justify-end" : "justify-start"} mb-2 group relative`}
    >
      <div
        ref={bubbleRef}
        id={`msg-${mensaje.id}`}
        className={`relative max-w-[75%] rounded-xl px-3 py-2 text-[15px] leading-snug ${estilosBurbuja}`}
      >
        {/* COLA DE LA BURBUJA */}
        <span
          className={`absolute top-0 w-0 h-0 border-b-[10px] border-b-transparent ${esPropio
              ? `right-[-10px] border-l-[10px] ${colorColaPropia}`
              : `left-[-10px] border-r-[10px] ${colorColaOtro}`
            }`}
        />

        {/* NOMBRE DEL REMITENTE */}
        {!esPropio && (
          <p
            className={`text-[11px] font-bold mb-1 leading-none ${colorNombre}`}
          >
            {mensaje.remitente.usuario_detalle?.nombres}{" "}
            {mensaje.remitente.usuario_detalle?.apellidos}
          </p>
        )}

        {/* CITA / RESPUESTA */}
        {mensaje.respuesta_a && (
          <div
            onClick={() =>
              !respuestaEliminada &&
              onIrAMensajeOriginal(mensaje.respuesta_a!.id)
            }
            className={`rounded-lg px-3 py-2 mb-2 border-l-[3px] transition-opacity ${
              respuestaEliminada
                ? ""
                : "cursor-pointer hover:opacity-90"
            } ${colorRespuesta}`}
          >
            {respuestaEliminada ? (
              <p className="text-xs text-gray-500 dark:text-gray-400 italic flex items-center gap-1">
                <span className="text-[10px]">🚫</span> Mensaje no disponible
              </p>
            ) : (
              <>
                <p className={`text-xs leading-tight ${colorTextoRespuesta}`}>
                  {mensaje.respuesta_a.remitente.usuario_detalle?.nombres}{" "}
                  {mensaje.respuesta_a.remitente.usuario_detalle?.apellidos}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 truncate leading-tight mt-0.5">
                  {mensaje.respuesta_a.texto ?? "📎 Archivo"}
                </p>
              </>
            )}
          </div>
        )}

        {/* ✅ CONTENIDO PRINCIPAL: FLEX COLUMN PARA ALINEAR HORA ABAJO */}
        <div className="flex flex-col gap-1">
          {/* TEXTO DEL MENSAJE */}
          {mensaje.texto && (
            <p className="whitespace-pre-wrap break-words pr-14">
              <span
                dangerouslySetInnerHTML={{
                  __html: parseEmoji(textoLimpio).replace(/\n/g, "<br/>"),
                }}
              />
            </p>
          )}

          {/* ADJUNTOS (IMÁGENES, AUDIOS, DOCS) */}
          {(mensaje.adjuntos ?? []).map((adj) => {
            const esImagen = adj.tipo.startsWith("image/");
            const esAudio = adj.tipo.startsWith("audio/");
            const esVideo = adj.tipo.startsWith("video/");
            const infoDoc =
              !esImagen && !esAudio && !esVideo ? getIconoTipo(adj.tipo) : null;

            return (
              <div key={adj.id} className="mt-1 first:mt-0">
                {esImagen ? (
                  <div className="rounded-lg overflow-hidden border border-black/10 dark:border-white/5 shadow-sm">
                    <img
                      src={getFullUrl(adj.url)}
                      alt={adj.nombre}
                      className="w-full h-auto max-h-[400px] object-cover cursor-pointer hover:opacity-95 transition-opacity"
                      onClick={() => onPreviewImage(getFullUrl(adj.url))}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          getAvatarUrl("/uploads/images/perfildefault.png") ?? "";
                      }}
                    />
                  </div>
                ) : esVideo ? (
                  <video
                    src={getFullUrl(adj.url)}
                    controls
                    preload="metadata"
                    className="w-full h-auto max-h-[400px] rounded-lg bg-black"
                  />
                ) : esAudio ? (
                  <AudioPlayer
                    url={getFullUrl(adj.url)}
                    esPropio={esPropio}
                    fotoRemitente={fotoRemitente}
                  />
                ) : (
                  infoDoc && (
                    <div
                      className="flex items-center gap-3 bg-black/5 dark:bg-white/5 rounded-lg p-3 cursor-pointer hover:bg-black/10 dark:hover:bg-white/10 transition-colors border border-black/5 dark:border-white/5"
                      onClick={() => window.open(getUrlVisor(adj), "_blank")}
                    >
                      <div
                        className={`w-10 h-10 flex items-center justify-center ${infoDoc.color} rounded-lg shrink-0 text-lg shadow-sm`}
                      >
                        {infoDoc.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-sm font-semibold truncate ${
                            esPropio
                              ? "text-white"
                              : "text-gray-900 dark:text-gray-100"
                          }`}
                        >
                          {adj.nombre}
                        </p>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                          {infoDoc.label}
                          {adj.size ? ` · ${formatFileSize(adj.size)}` : ""}
                        </p>
                      </div>
                      <button
                        onClick={(e) => handleDescargar(e, adj)}
                        className="shrink-0 p-1.5 hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition-colors"
                        title="Descargar"
                      >
                        <Download className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                      </button>
                    </div>
                  )
                )}
              </div>
            );
          })}

          {/* ✅ METADATOS: SIEMPRE ABAJO Y A LA DERECHA */}
          <div
            className={`flex items-center justify-end gap-1 select-none mt-0.5 ${colorMeta}`}
          >
            {mensaje.editado && (
              <span className="text-[10px] italic opacity-70">editado</span>
            )}
            {mensaje.fijado_en && (
              <Pin className="w-3 h-3 text-yellow-400/80" />
            )}
            <span className="text-[11px] font-medium tabular-nums opacity-90">
              {hora}
            </span>
            {esPropio && <CheckCheck className={`w-3.5 h-3.5 ${colorCheck}`} />}
          </div>
        </div>

        {/* REACCIONES */}
        {Object.keys(reaccionesAgrupadas).length > 0 && (
          <div
            className={`absolute -bottom-3 flex gap-1 z-10 ${esPropio ? "right-2" : "left-2"}`}
          >
            {Object.entries(reaccionesAgrupadas).map(([emoji, ids]) => (
              <button
                key={emoji}
                onClick={() =>
                  onToggleReaccion(
                    mensaje.id,
                    emoji,
                    ids.map(Number).includes(userId),
                  )
                }
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs border shadow-sm backdrop-blur-sm transition-all hover:scale-105 ${ids.map(Number).includes(userId)
                    ? "bg-[#004a99]/20 border-[#004a99]/40 text-[#004a99] dark:bg-blue-500/20 dark:border-blue-400/40 dark:text-blue-300"
                    : "bg-white/80 dark:bg-[#1e293b]/80 border-gray-200 dark:border-[#334155] text-gray-600 dark:text-gray-300"
                  }`}
              >
                <span>{emoji}</span>
                {ids.length > 1 && (
                  <span className="text-[10px] font-bold">{ids.length}</span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* MENÚ DE TRES PUNTOS */}
        <div
          ref={menuRef}
          className={`absolute top-1 opacity-0 group-hover:opacity-100 transition-opacity z-20 ${esPropio ? "left-[-28px]" : "right-[-28px]"
            }`}
        >
          <button
            onClick={toggleMenu}
            className="p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition-colors"
          >
            <ChevronDown className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </button>

          {mostrarMenu &&
            createPortal(
              <div
                ref={dropdownRef}
                className="fixed z-50 bg-white dark:bg-[#1e293b] rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.15)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] border border-gray-200 dark:border-[#334155] w-[240px] overflow-hidden py-1.5 animate-in fade-in zoom-in-95 duration-150"
                style={menuPos}
              >
                <button
                  onClick={() => {
                    onResponder(mensaje);
                    setMostrarMenu(false);
                  }}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-[#334155] w-full transition-colors"
                >
                  <Reply className="w-4 h-4 text-[#004a99] dark:text-blue-400" />{" "}
                  Responder
                </button>
                <button
                  onClick={() => {
                    onCopiar(mensaje.texto ?? "");
                    setMostrarMenu(false);
                  }}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-[#334155] w-full transition-colors"
                >
                  <Copy className="w-4 h-4 text-[#004a99] dark:text-blue-400" />{" "}
                  Copiar
                </button>
                <button
                  onClick={() => {
                    onReenviar(mensaje);
                    setMostrarMenu(false);
                  }}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-[#334155] w-full transition-colors"
                >
                  <Share2 className="w-4 h-4 text-[#004a99] dark:text-blue-400" />{" "}
                  Reenviar
                </button>

                {(esPropio || esAdmin) && (
                  <button
                    onClick={() => {
                      onFijar(mensaje.id, !mensaje.fijado_en);
                      setMostrarMenu(false);
                    }}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-[#334155] w-full transition-colors"
                  >
                    <Pin className="w-4 h-4 text-[#004a99] dark:text-blue-400" />
                    {mensaje.fijado_en ? "Desfijar" : "Fijar"}
                  </button>
                )}

                {esPropio && (
                  <button
                    onClick={() => {
                      onStartEdit(mensaje.id, mensaje.texto ?? "");
                      setMostrarMenu(false);
                    }}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-[#334155] w-full transition-colors"
                  >
                    <Pencil className="w-4 h-4 text-[#004a99] dark:text-blue-400" />{" "}
                    Editar
                  </button>
                )}

                {(esPropio || esAdmin) && (
                  <div className="h-px bg-gray-200 dark:bg-[#334155] my-1" />
                )}

                {(esPropio || esAdmin) && (
                  <button
                    onClick={() => {
                      onBorrar(mensaje.id, esAdmin);
                      setMostrarMenu(false);
                    }}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 w-full transition-colors"
                  >
                    <Trash2 className="w-4 h-4" /> Eliminar
                  </button>
                )}
              </div>,
              document.body,
            )}
        </div>
      </div>
    </div>
  );
}