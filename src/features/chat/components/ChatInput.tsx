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
} from "lucide-react";
import type { Mensaje } from "../types/chat.types";
import type { AdjuntoPendiente } from "./AttachmentPreview";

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
}: ChatInputProps) {
  const [texto, setTexto] = useState("");
  const [mostrarEmojis, setMostrarEmojis] = useState(false);
  const [grabando, setGrabando] = useState(false);
  const { theme } = useTheme();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const typingTimeout = useRef<NodeJS.Timeout | null>(null);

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

  const GANANCIA_MICROFONO = 2.5;

  const iniciarGrabacion = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: false,
          channelCount: 1,
        },
      });

      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const gainNode = audioContext.createGain();
      gainNode.gain.value = GANANCIA_MICROFONO;
      const destination = audioContext.createMediaStreamDestination();
      source.connect(gainNode);
      gainNode.connect(destination);

      const mediaRecorder = new MediaRecorder(destination.stream, {
        mimeType: "audio/webm;codecs=opus",
        audioBitsPerSecond: 128000,
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        const nuevoAdjunto: AdjuntoPendiente = {
          nombre: `audio_${Date.now()}.webm`,
          tipo: "audio/webm",
          url: "",
          size: blob.size,
          preview: url,
        };

        onAgregarAdjuntos([nuevoAdjunto]);
        stream.getTracks().forEach((t) => t.stop());
        audioContext.close();
      };

      mediaRecorder.start();
      setGrabando(true);
    } catch (err) {
      console.error("Error al grabar: ", err);
    }
  };

  const detenerGrabacion = () => {
    mediaRecorderRef.current?.stop();
    setGrabando(false);
  };

  const cancelarGrabacion = () => {
    if (mediaRecorderRef.current && grabando) {
      mediaRecorderRef.current.stop();
      setGrabando(false);
    }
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
    <div className="flex flex-col bg-white dark:bg-[#202c33]">
      {editandoMensajeId && (
        <div className="flex items-center gap-2 px-4 py-1.5 border-l-[3px] border-[#06cf9c] bg-slate-100 dark:bg-[#1f2c34]">
          <Pencil className="w-3.5 h-3.5 text-[#06cf9c] shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[12px] text-[#06cf9c] font-semibold leading-tight">
              Editando mensaje
            </p>
            <p className="text-[12px] text-slate-500 dark:text-[#8696a0] truncate leading-tight">
              {mensajes.find((m) => m.id === editandoMensajeId)?.texto}
            </p>
          </div>
          <button
            onClick={() => {
              onCancelEdit();
              setTexto("");
            }}
            className="p-1 hover:bg-slate-200 dark:hover:bg-[#2a3942] rounded-full shrink-0"
          >
            <X className="w-4 h-4 text-slate-500 dark:text-[#8696a0]" />
          </button>
        </div>
      )}

      {respondiendoA && (
        <div className="flex items-center gap-2 px-4 py-1.5 border-l-[3px] border-[#06cf9c] bg-slate-100 dark:bg-[#1f2c34]">
          <Reply className="w-3.5 h-3.5 text-[#06cf9c] shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[12px] text-[#06cf9c] font-semibold leading-tight">
              Respondiendo a {respondiendoA.remitente.usuario_detalle?.nombres}
            </p>
            <p className="text-[12px] text-slate-500 dark:text-[#8696a0] truncate leading-tight">
              {respondiendoA.texto ?? "📎 Archivo"}
            </p>
          </div>
          <button
            onClick={onCancelReply}
            className="p-1 hover:bg-slate-200 dark:hover:bg-[#2a3942] rounded-full shrink-0"
          >
            <X className="w-4 h-4 text-slate-500 dark:text-[#8696a0]" />
          </button>
        </div>
      )}

      {grabando && (
        <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-200 dark:border-[#2a3942]">
          <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
          <span className="text-[13px] text-red-400 flex-1">
            Grabando audio...
          </span>
          <button
            onClick={detenerGrabacion}
            className="p-1.5 bg-[#06cf9c] rounded-full hover:bg-[#05b389] transition-colors"
          >
            <StopCircle className="w-4 h-4 text-slate-900 dark:text-[#111b21]" />
          </button>
          <button
            onClick={cancelarGrabacion}
            className="p-1.5 hover:bg-slate-200 dark:hover:bg-[#2a3942] rounded-full transition-colors"
          >
            <X className="w-4 h-4 text-red-400" />
          </button>
        </div>
      )}

      <div className="relative">
        <div className="flex items-end gap-1 px-2 py-2">
          <div className="relative mb-1">
            <button
              onClick={() => !estaBloqueado && setMostrarEmojis(!mostrarEmojis)}
              disabled={estaBloqueado}
              className={`p-2 rounded-full transition-colors ${
                estaBloqueado
                  ? "opacity-30 cursor-not-allowed"
                  : "hover:bg-slate-200 dark:hover:bg-[#2a3942]"
              }`}
            >
              <Smile className="w-6 h-6 text-slate-500 dark:text-[#8696a0]" />
            </button>
            {mostrarEmojis && !estaBloqueado && (
              <div className="absolute bottom-12 left-0 z-40 shadow-2xl">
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
                : "hover:bg-slate-200 dark:hover:bg-[#2a3942]"
            }`}
          >
            <Paperclip className="w-6 h-6 text-slate-500 dark:text-[#8696a0]" />
          </button>

          {!grabando && (
            <button
              onClick={() => !estaBloqueado && iniciarGrabacion()}
              disabled={estaBloqueado}
              className={`p-2 rounded-full mb-1 transition-colors ${
                estaBloqueado
                  ? "opacity-30 cursor-not-allowed"
                  : "hover:bg-slate-200 dark:hover:bg-[#2a3942]"
              }`}
            >
              <Mic className="w-6 h-6 text-slate-500 dark:text-[#8696a0]" />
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
            className={`flex-1 rounded-lg px-4 py-2.5 text-[15px] outline-none resize-none overflow-y-auto custom-scrollbar ${
              estaBloqueado
                ? "bg-slate-100 dark:bg-[#2a3942]/50 text-slate-500 dark:text-[#8696a0] cursor-not-allowed placeholder:text-slate-400 dark:placeholder:text-[#8696a0]/50"
                : "bg-slate-100 dark:bg-[#2a3942] text-slate-800 dark:text-[#e9edef] placeholder:text-slate-500 dark:placeholder:text-[#8696a0]"
            }`}
            style={{ minHeight: "44px", maxHeight: "120px" }}
          />

          <button
            onClick={handleEnviar}
            disabled={
              estaBloqueado ||
              (!texto.trim() && adjuntosPendientes.length === 0) ||
              subiendo
            }
            className={`p-2 rounded-full mb-1 transition-colors ${
              estaBloqueado
                ? "opacity-30 cursor-not-allowed"
                : "hover:bg-slate-200 dark:hover:bg-[#2a3942] disabled:opacity-50 disabled:cursor-not-allowed"
            }`}
          >
            <Send className="w-6 h-6 text-slate-500 dark:text-[#8696a0]" />
          </button>
        </div>
      </div>
    </div>
  );
}
