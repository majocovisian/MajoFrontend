"use client";

import { useState, useRef, useEffect } from "react";
import DOMPurify from "dompurify";
import { format } from "date-fns";
import twemoji from "twemoji";
import {
  Smile,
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

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000";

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
}: MessageBubbleProps) {
  const [mostrarMenu, setMostrarMenu] = useState(false);
  const [menuPos, setMenuPos] = useState<Record<string, number | undefined>>(
    {},
  );
  const menuRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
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

  const toggleMenu = () => {
    if (!mostrarMenu && bubbleRef.current) {
      const rect = bubbleRef.current.getBoundingClientRect();
      const espacioAbajo = window.innerHeight - rect.bottom;
      const MENU_WIDTH = 240;
      const MARGEN = 8;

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
        right = Math.max(MARGEN, right);
      }

      if (espacioAbajo < 280) {
        setMenuPos({
          bottom: window.innerHeight - rect.top + MARGEN,
          left,
          right,
        });
      } else {
        setMenuPos({ top: rect.bottom + MARGEN, left, right });
      }
    }
    setMostrarMenu(!mostrarMenu);
  };

  const getFullUrl = (path: string) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    return `${API_URL}${path}`;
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

  if (mensaje.anulado) {
    return (
      <div
        className={`flex ${esPropio ? "justify-end" : "justify-start"} mb-0.5`}
      >
        <div
          className={`rounded-lg px-3 py-1.5 max-w-[70%] text-[13.5px] italic flex items-center gap-1.5 ${
            esPropio
              ? "bg-[#005c4b]/60 text-[#8696a0]"
              : "bg-[#202c33]/60 text-[#8696a0]"
          }`}
        >
          <span className="text-[11px]">🚫</span>
          <span>Mensaje no disponible</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex ${esPropio ? "justify-end" : "justify-start"} mb-0.5 group relative`}
    >
      <div
        ref={bubbleRef}
        className={`relative max-w-[65%] rounded-lg px-2.5 py-1 text-[14px] leading-[19px] shadow-sm ${
          esPropio
              ? "bg-emerald-700 dark:bg-[#005c4b] text-white dark:text-[#e9edef] rounded-tr-none"
              : "bg-white dark:bg-[#202c33] text-slate-800 dark:text-[#e9edef] rounded-tl-none border border-slate-200 dark:border-transparent"
        }`}
      >
        <span
          className={`absolute top-0 w-0 h-0 ${
            esPropio
              ? "right-[-8px] border-b-[8px] border-b-transparent border-l-[8px] border-l-[#005c4b]"
              : "left-[-8px] border-b-[8px] border-b-transparent border-r-[8px] border-r-[#202c33]"
          }`}
        />

        {!esPropio && (
          <p className="text-[12.5px] font-semibold text-[#06cf9c] mb-0.5 leading-tight">
            {mensaje.remitente.usuario_detalle?.nombres}{" "}
            {mensaje.remitente.usuario_detalle?.apellidos}
          </p>
        )}

        {mensaje.respuesta_a && (
          <div className="bg-slate-100 dark:bg-black/20 rounded px-2 py-1 mb-1 border-l-[3px] border-[#06cf9c] cursor-pointer">
            {respuestaEliminada ? (
              <p className="text-[12px] text-slate-500 dark:text-[#8696a0] italic flex items-center gap-1">
                <span className="text-[10px]">🚫</span> Mensaje no disponible
              </p>
            ) : (
              <>
                <p className="text-[12px] text-[#06cf9c] font-semibold leading-tight">
                  {mensaje.respuesta_a.remitente.usuario_detalle?.nombres}{" "}
                  {mensaje.respuesta_a.remitente.usuario_detalle?.apellidos}
                </p>
                <p className="text-[12px] text-slate-500 dark:text-[#8696a0] truncate leading-tight">
                  {mensaje.respuesta_a.texto ?? "📎 Archivo"}
                </p>
              </>
            )}
          </div>
        )}

        {mensaje.texto && (
          <p className="whitespace-pre-wrap break-words">
            <span
              dangerouslySetInnerHTML={{
                __html: parseEmoji(textoLimpio).replace(/\n/g, "<br/>"),
              }}
            />
            <span className="float-right mt-[3px] ml-2 inline-flex items-center gap-1 whitespace-nowrap select-none">
              {mensaje.editado && (
                <span className="text-[10px] text-[#8696a0]/70 italic">
                  editado
                </span>
              )}
              {mensaje.fijado_en && (
                <Pin className="w-2.5 h-2.5 text-yellow-500/70" />
              )}
              <span className="text-[10.5px] text-[#8696a0]/80">{hora}</span>
              {esPropio && (
                <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb]" />
              )}
            </span>
          </p>
        )}

        {(mensaje.adjuntos ?? []).map((adj) => {
          const esImagen = adj.tipo.startsWith("image/");
          const esAudio = adj.tipo.startsWith("audio/");
          const infoDoc = !esImagen && !esAudio ? getIconoTipo(adj.tipo) : null;

          return (
            <div key={adj.id} className="mt-1">
              {esImagen ? (
                <img
                  src={getFullUrl(adj.url)}
                  alt={adj.nombre}
                  className="rounded-md max-w-[250px] cursor-pointer hover:opacity-90"
                  onClick={() => onPreviewImage(getFullUrl(adj.url))}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "/uploads/images/perfildefault.png";
                  }}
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
                    className="flex items-center gap-2.5 bg-slate-100 dark:bg-black/20 rounded-md p-2.5 max-w-[250px] cursor-pointer hover:bg-slate-200 dark:hover:bg-black/30 transition-colors"
                    onClick={() => window.open(getUrlVisor(adj), "_blank")}
                  >
                    <div
                      className={`w-10 h-10 flex items-center justify-center ${infoDoc.color} rounded-lg shrink-0 text-lg`}
                    >
                      {infoDoc.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] text-slate-800 dark:text-[#e9edef] truncate">
                        {adj.nombre}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-[#8696a0]">
                        {infoDoc.label}
                        {adj.size ? ` · ${formatFileSize(adj.size)}` : ""}
                      </p>
                    </div>
                    <button
                      onClick={(e) => handleDescargar(e, adj)}
                      className="shrink-0 p-1 hover:bg-white/10 rounded-full"
                      title="Descargar"
                    >
                      <Download className="w-4 h-4 text-[#8696a0]" />
                    </button>
                  </div>
                )
              )}
            </div>
          );
        })}

        {!mensaje.texto && (
          <div className="flex items-center justify-end gap-1 mt-0.5">
            {mensaje.editado && (
              <span className="text-[10px] text-[#8696a0]/70 italic">
                editado
              </span>
            )}
            {mensaje.fijado_en && (
              <Pin className="w-2.5 h-2.5 text-yellow-500/70" />
            )}
            <span className="text-[10.5px] text-[#8696a0]/80">{hora}</span>
            {esPropio && <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb]" />}
          </div>
        )}

        {Object.keys(reaccionesAgrupadas).length > 0 && (
          <div
            className={`absolute -bottom-3 flex gap-0.5 ${esPropio ? "right-1" : "left-1"}`}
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
                className={`flex items-center gap-0.5 px-1 py-0 rounded-full text-[11px] border shadow-sm ${
                  ids.map(Number).includes(userId)
                    ? "bg-[#06cf9c]/20 border-[#06cf9c]/40"
                    : "bg-slate-100 dark:bg-[#2a3942] border-slate-200 dark:border-[#3b4a54]"
                }`}
              >
                <span>{emoji}</span>
                {ids.length > 1 && (
                  <span className="text-[#8696a0] text-[10px]">
                    {ids.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        <div
          ref={menuRef}
          className={`absolute top-0 opacity-0 group-hover:opacity-100 transition-opacity z-10 ${
            esPropio ? "left-[-24px]" : "right-[-24px]"
          }`}
        >
          <button
            onClick={toggleMenu}
            className="p-0.5 hover:bg-[#2a3942] rounded-full"
          >
            <ChevronDown className="w-4 h-4 text-[#8696a0]" />
          </button>

          {mostrarMenu && (
            <div
              className="fixed z-50 bg-[#233138] rounded-lg shadow-[0_4px_20px_rgba(0,0,0,0.5)] border border-[#2a3942]/60 w-[240px] overflow-hidden py-1.5"
              style={menuPos}
            >
              <button
                onClick={() => {
                  onResponder(mensaje);
                  setMostrarMenu(false);
                }}
                className="flex items-center gap-4 px-4 py-2.5 text-[16px] text-[#e9edef] hover:bg-[#2a3942] w-full"
              >
                <Reply className="w-[18px] h-[18px] text-[#8696a0]" /> Responder
              </button>
              <button
                onClick={() => {
                  onCopiar(mensaje.texto ?? "");
                  setMostrarMenu(false);
                }}
                className="flex items-center gap-4 px-4 py-2.5 text-[16px] text-[#e9edef] hover:bg-[#2a3942] w-full"
              >
                <Copy className="w-[18px] h-[18px] text-[#8696a0]" /> Copiar
              </button>
              <button
                onClick={() => setMostrarMenu(false)}
                className="flex items-center gap-4 px-4 py-2.5 text-[16px] text-[#e9edef] hover:bg-[#2a3942] w-full"
              >
                <Smile className="w-[18px] h-[18px] text-[#8696a0]" />{" "}
                Reaccionar
              </button>
              <button
                onClick={() => setMostrarMenu(false)}
                className="flex items-center gap-4 px-4 py-2.5 text-[16px] text-[#e9edef] hover:bg-[#2a3942] w-full"
              >
                <Share2 className="w-[18px] h-[18px] text-[#8696a0]" /> Reenviar
              </button>

              {(esPropio || esAdmin) && (
                <button
                  onClick={() => {
                    onFijar(mensaje.id, !mensaje.fijado_en);
                    setMostrarMenu(false);
                  }}
                  className="flex items-center gap-4 px-4 py-2.5 text-[16px] text-[#e9edef] hover:bg-[#2a3942] w-full"
                >
                  <Pin className="w-[18px] h-[18px] text-[#8696a0]" />{" "}
                  {mensaje.fijado_en ? "Desfijar" : "Fijar"}
                </button>
              )}

              {esPropio && (
                <button
                  onClick={() => {
                    onStartEdit(mensaje.id, mensaje.texto ?? "");
                    setMostrarMenu(false);
                  }}
                  className="flex items-center gap-4 px-4 py-2.5 text-[16px] text-[#e9edef] hover:bg-[#2a3942] w-full"
                >
                  <Pencil className="w-[18px] h-[18px] text-[#8696a0]" /> Editar
                </button>
              )}

              {(esPropio || esAdmin) && (
                <button
                  onClick={() => {
                    onBorrar(mensaje.id, esAdmin);
                    setMostrarMenu(false);
                  }}
                  className="flex items-center gap-4 px-4 py-2.5 text-[16px] text-red-400 hover:bg-[#2a3942] w-full"
                >
                  <Trash2 className="w-[18px] h-[18px]" /> Eliminar
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
