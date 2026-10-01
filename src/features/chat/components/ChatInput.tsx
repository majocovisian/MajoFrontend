"use client";

import { useState, useRef, useEffect } from "react";
import EmojiPicker, { Theme, EmojiClickData } from "emoji-picker-react";
import { useTheme } from "next-themes";
import {
  Smile,
  Paperclip,
  Mic,
  StopCircle,
  Send,
  X,
  Reply,
  Pencil,
  UploadCloud,
} from "lucide-react";
import type { Mensaje } from "../types/chat.types";
import type { AdjuntoPendiente } from "./AttachmentPreview";
import { useAudioRecorder } from "../hooks/useAudioRecorder";

interface ChatInputProps {
  conversacionId: number | null;
  editandoMensajeId: number | null;
  respondiendoA: Mensaje | null;
  mensajes: Mensaje[];
  adjuntosPendientes: AdjuntoPendiente[];
  subiendo: boolean;
  estaBloqueado?: boolean;
  onEnviarMensaje: (
    texto: string,
    idRespuestaA?: number,
    adjuntos?: { nombre: string; tipo: string; url: string; size?: number }[],
  ) => void;
  onEditarMensaje: (id: number, texto: string) => void;
  onNotificarEscribiendo: (id: number) => void;
  onCancelEdit: () => void;
  onCancelReply: () => void;
  onAgregarAdjuntos: (nuevos: AdjuntoPendiente[]) => void;
  onEnviarAdjuntosPendientes: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onDropFiles?: (files: FileList) => void;
}

export function ChatInput({
  conversacionId,
  editandoMensajeId,
  respondiendoA,
  mensajes,
  adjuntosPendientes,
  subiendo,
  estaBloqueado = false,
  onEnviarMensaje,
  onEditarMensaje,
  onNotificarEscribiendo,
  onCancelEdit,
  onCancelReply,
  onAgregarAdjuntos,
  onEnviarAdjuntosPendientes,
  fileInputRef,
  onDropFiles,
}: ChatInputProps) {
  const [texto, setTexto] = useState("");
  const [mostrarEmojis, setMostrarEmojis] = useState(false);
  const [esArrastrando, setEsArrastrando] = useState(false);
  const { theme } = useTheme();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeout = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);
  const emojiBotonRef = useRef<HTMLButtonElement>(null);

  // ✅ Toda la lógica de grabación (getUserMedia, cadena de audio,
  // MediaRecorder, cleanup) vive ahora en este hook separado.
  const {
    grabando,
    duracionSegundos,
    iniciarGrabacion,
    detenerGrabacion,
    cancelarGrabacion,
  } = useAudioRecorder((audio) => {
    // El tipo real depende del navegador (webm en Chrome, mp4/AAC en
    // Safari) - usamos ".m4a" para el caso mp4 en vez de ".mp4": el backend
    // bloquea ".mp4" a propósito (whitelist anti-video en chat.controller),
    // y ".m4a" es la extensión estándar para audio AAC en contenedor MP4.
    const extension = audio.tipo.includes("mp4") ? "m4a" : "webm";
    const nuevoAdjunto: AdjuntoPendiente = {
      nombre: `audio_${Date.now()}.${extension}`,
      tipo: audio.tipo,
      url: "",
      size: audio.size,
      preview: audio.url,
    };
    onAgregarAdjuntos([nuevoAdjunto]);
  });

  const formatearDuracion = (segundos: number) => {
    const mm = Math.floor(segundos / 60)
      .toString()
      .padStart(2, "0");
    const ss = (segundos % 60).toString().padStart(2, "0");
    return `${mm}:${ss}`;
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        120,
      )}px`;
    }
  }, [texto]);

  useEffect(() => {
    if (!editandoMensajeId && !respondiendoA && textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [editandoMensajeId, respondiendoA]);

  // ✅ DRAG & DROP GLOBAL: Detecta arrastre en toda la ventana
  useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      if (!estaBloqueado) setEsArrastrando(true);
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      if (
        e.clientX === 0 ||
        e.clientY === 0 ||
        e.clientX >= window.innerWidth ||
        e.clientY >= window.innerHeight
      ) {
        setEsArrastrando(false);
      }
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      setEsArrastrando(false);
      if (estaBloqueado || !e.dataTransfer?.files.length) return;

      if (onDropFiles) {
        onDropFiles(e.dataTransfer.files);
      }
    };

    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("dragleave", handleDragLeave);
    window.addEventListener("drop", handleDrop);

    return () => {
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("dragleave", handleDragLeave);
      window.removeEventListener("drop", handleDrop);
    };
  }, [estaBloqueado, onDropFiles]);

  // Cierra el selector de emoji al hacer clic afuera (del picker y del
  // botón que lo abre/cierra, para no cerrarlo y reabrirlo en el mismo clic).
  useEffect(() => {
    if (!mostrarEmojis) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(target) &&
        emojiBotonRef.current &&
        !emojiBotonRef.current.contains(target)
      ) {
        setMostrarEmojis(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [mostrarEmojis]);

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    setTexto((prev) => prev + emojiData.emoji);
    textareaRef.current?.focus();
  };

  const handleTyping = () => {
    if (!conversacionId) return;
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    onNotificarEscribiendo(conversacionId);
    typingTimeout.current = setTimeout(() => {}, 2000);
  };

  const handleEnviar = async () => {
    if (subiendo || estaBloqueado) return;

    if (editandoMensajeId) {
      if (!texto.trim()) return;
      onEditarMensaje(editandoMensajeId, texto.trim());
      setTexto("");
      onCancelEdit();
      return;
    }

    if (adjuntosPendientes.length > 0) {
      onEnviarAdjuntosPendientes();
      return;
    }

    if (!texto.trim() && !respondiendoA) return;

    onEnviarMensaje(texto, respondiendoA?.id);
    setTexto("");
    onCancelReply();
  };

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col bg-white dark:bg-[#1e293b] border-t border-gray-200 dark:border-[#334155]"
    >
      {/* ✅ DROPZONE ÁREA DE MENSAJES - Tapa solo la zona roja */}
      {esArrastrando && !estaBloqueado && (
        <div className="absolute inset-x-0 bottom-full z-50 flex flex-col items-center justify-center h-[calc(100vh-200px)] min-h-[400px] bg-[#004a99]/95 backdrop-blur-md border-[6px] border-dashed border-white/40 rounded-b-none transition-all duration-200 animate-in fade-in zoom-in-95 pointer-events-none">
          <UploadCloud className="w-24 h-24 text-white mb-6 opacity-90 animate-bounce" />
          <p className="text-4xl font-black text-white tracking-wide drop-shadow-lg">
            Suelta los archivos aquí
          </p>
          <p className="text-blue-100 mt-4 text-lg font-medium">
            Imágenes, videos, documentos o audios
          </p>
        </div>
      )}

      {/* BARRA DE EDICIÓN / RESPUESTA */}
      {editandoMensajeId && (
        <div className="flex items-center gap-2 px-4 py-2 border-l-4 border-[#004a99] bg-blue-50 dark:bg-[#0f172a]/50">
          <Pencil className="w-4 h-4 text-[#004a99] dark:text-blue-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-[#004a99] dark:text-blue-400 font-bold leading-tight">
              Editando mensaje
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 truncate leading-tight">
              {mensajes.find((m) => m.id === editandoMensajeId)?.texto}
            </p>
          </div>
          <button
            onClick={() => {
              onCancelEdit();
              setTexto("");
            }}
            className="p-1 hover:bg-blue-100 dark:hover:bg-[#334155] rounded-full shrink-0 transition-colors"
          >
            <X className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </button>
        </div>
      )}

      {respondiendoA && (
        <div className="flex items-center gap-2 px-4 py-2 border-l-4 border-[#004a99] bg-blue-50 dark:bg-[#0f172a]/50">
          <Reply className="w-4 h-4 text-[#004a99] dark:text-blue-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-[#004a99] dark:text-blue-400 font-bold leading-tight">
              Respondiendo a {respondiendoA.remitente.usuario_detalle?.nombres}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 truncate leading-tight">
              {respondiendoA.texto ?? "📎 Archivo"}
            </p>
          </div>
          <button
            onClick={onCancelReply}
            className="p-1 hover:bg-blue-100 dark:hover:bg-[#334155] rounded-full shrink-0 transition-colors"
          >
            <X className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </button>
        </div>
      )}

      {/* BARRA DE GRABACIÓN */}
      {grabando && (
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-[#334155] bg-red-50 dark:bg-red-900/10">
          <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
          <span className="text-sm text-red-600 dark:text-red-400 font-bold flex-1">
            Grabando audio... {formatearDuracion(duracionSegundos)}
          </span>
          <button
            onClick={detenerGrabacion}
            className="p-2 bg-[#004a99] hover:bg-[#003a7a] rounded-full shadow-md transition-transform active:scale-95"
          >
            <StopCircle className="w-5 h-5 text-white" />
          </button>
          <button
            onClick={cancelarGrabacion}
            className="p-2 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-red-500" />
          </button>
        </div>
      )}

      {/* INPUT AREA PRINCIPAL */}
      <div className="flex items-end gap-2 px-3 py-3">
        <div className="relative mb-1">
          <button
            ref={emojiBotonRef}
            onClick={() => !estaBloqueado && setMostrarEmojis(!mostrarEmojis)}
            disabled={estaBloqueado}
            className={`p-2 rounded-full transition-colors ${
              estaBloqueado
                ? "opacity-30 cursor-not-allowed"
                : "hover:bg-gray-100 dark:hover:bg-[#334155] text-[#004a99] dark:text-blue-400"
            }`}
          >
            <Smile className="w-6 h-6" />
          </button>
          {mostrarEmojis && !estaBloqueado && (
            <div
              ref={emojiPickerRef}
              className="absolute bottom-14 left-0 z-40 shadow-2xl rounded-lg overflow-hidden border border-gray-200 dark:border-[#334155]"
            >
              <EmojiPicker
                theme={theme === "dark" ? Theme.DARK : Theme.LIGHT}
                onEmojiClick={handleEmojiClick}
                width={320}
                height={400}
              />
            </div>
          )}
        </div>

        <button
          onClick={() => !estaBloqueado && fileInputRef.current?.click()}
          disabled={estaBloqueado}
          className={`p-2 rounded-full mb-1 transition-colors ${
            estaBloqueado
              ? "opacity-30 cursor-not-allowed"
              : "hover:bg-gray-100 dark:hover:bg-[#334155] text-[#004a99] dark:text-blue-400"
          }`}
        >
          <Paperclip className="w-6 h-6" />
        </button>

        {!grabando && (
          <button
            onClick={() => !estaBloqueado && iniciarGrabacion()}
            disabled={estaBloqueado}
            className={`p-2 rounded-full mb-1 transition-colors ${
              estaBloqueado
                ? "opacity-30 cursor-not-allowed"
                : "hover:bg-gray-100 dark:hover:bg-[#334155] text-[#004a99] dark:text-blue-400"
            }`}
          >
            <Mic className="w-6 h-6" />
          </button>
        )}

        <textarea
          ref={textareaRef}
          value={texto}
          onChange={(e) => {
            if (!estaBloqueado) {
              setTexto(e.target.value);
              handleTyping();
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !estaBloqueado) {
              e.preventDefault();
              handleEnviar();
            }
          }}
          placeholder={
            estaBloqueado
              ? "🔒 No tienes permiso para escribir aquí"
              : editandoMensajeId
                ? "Edita el mensaje..."
                : "Escribe un mensaje"
          }
          disabled={estaBloqueado}
          rows={1}
          className={`flex-1 rounded-xl px-4 py-3 text-base outline-none resize-none overflow-y-auto custom-scrollbar transition-colors ${
            estaBloqueado
              ? "bg-gray-100 dark:bg-[#0f172a]/50 text-gray-500 dark:text-gray-500 cursor-not-allowed placeholder:text-gray-400"
              : "bg-gray-100 dark:bg-[#0f172a] text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:ring-2 focus:ring-[#004a99]/20 dark:focus:ring-blue-500/20"
          }`}
          style={{ minHeight: "48px", maxHeight: "120px" }}
        />

        <button
          onClick={handleEnviar}
          disabled={
            estaBloqueado ||
            (!texto.trim() && adjuntosPendientes.length === 0) ||
            subiendo
          }
          className={`p-3 rounded-full mb-1 transition-all shadow-sm ${
            estaBloqueado || (!texto.trim() && adjuntosPendientes.length === 0)
              ? "bg-gray-200 dark:bg-[#334155] text-gray-400 cursor-not-allowed"
              : "bg-[#004a99] hover:bg-[#003a7a] text-white transform hover:scale-105 active:scale-95"
          }`}
        >
          <Send className="w-5 h-5 ml-0.5" />
        </button>
      </div>
    </div>
  );
}
