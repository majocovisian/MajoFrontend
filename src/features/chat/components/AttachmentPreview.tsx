"use client";

import { useState, useRef } from "react";
import EmojiPicker, { Theme, EmojiClickData } from "emoji-picker-react";
import { useTheme } from "next-themes";
import {
  X,
  Plus,
  Send,
  Smile,
  Pencil,
  Square,
  Download,
  Headphones,
} from "lucide-react";
import {
  getIconoTipo,
  formatFileSize as formatSize,
} from "../hooks/Attachmentdisplay";

export interface AdjuntoPendiente {
  nombre: string;
  tipo: string;
  url: string;
  size: number;
  preview?: string;
  file?: File;
}

interface AttachmentPreviewProps {
  adjuntos: AdjuntoPendiente[];
  indiceActivo: number;
  texto: string;
  onTextoChange: (t: string) => void;
  onEnviar: () => void;
  onCerrar: () => void;
  onQuitarAdjunto: (index: number) => void;
  onAgregarMas: () => void;
  onSelectAdjunto: (index: number) => void;
  subiendo: boolean;
}

export function AttachmentPreview({
  adjuntos,
  indiceActivo,
  texto,
  onTextoChange,
  onEnviar,
  onCerrar,
  onQuitarAdjunto,
  onAgregarMas,
  onSelectAdjunto,
  subiendo,
}: AttachmentPreviewProps) {
  const [mostrarEmojis, setMostrarEmojis] = useState(false);
  const { theme } = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const activo = adjuntos[indiceActivo];

  if (!activo) return null;

  const esImagen = activo.tipo.startsWith("image/");
  const esAudio = activo.tipo.startsWith("audio/");
  const esVideo = activo.tipo.startsWith("video/");
  const esDocumento = !esImagen && !esAudio && !esVideo;
  const infoDoc = esDocumento ? getIconoTipo(activo.tipo) : null;

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    onTextoChange(texto + emojiData.emoji);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onEnviar();
    }
    if (e.key === "Escape") onCerrar();
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#0b141a]">
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-100 dark:bg-[#1f2c34] shrink-0">
        <button
          onClick={onCerrar}
          className="p-1.5 hover:bg-slate-200 dark:hover:bg-[#2a3942] rounded-full"
        >
          <X className="w-4 h-4 text-slate-700 dark:text-[#e9edef]" />
        </button>
        {esImagen && (
          <div className="flex items-center gap-1">
            <button
              className="p-1.5 hover:bg-slate-200 dark:hover:bg-[#2a3942] rounded-full"
              title="Dibujar"
            >
              <Pencil className="w-4 h-4 text-slate-700 dark:text-[#e9edef]" />
            </button>
            <button
              className="p-1.5 hover:bg-slate-200 dark:hover:bg-[#2a3942] rounded-full"
              title="Recortar"
            >
              <Square className="w-4 h-4 text-slate-700 dark:text-[#e9edef]" />
            </button>
          </div>
        )}
        {esDocumento && (
          <span className="text-slate-800 dark:text-[#e9edef] text-xs font-medium truncate max-w-50">
            {activo.nombre}
          </span>
        )}
        {esAudio && (
          <span className="text-slate-900 dark:text-[#e9edef] text-xs font-medium">Audio</span>
        )}
        <div className="flex items-center gap-1">
          <button className="p-1.5 hover:bg-slate-200 dark:hover:bg-[#2a3942] rounded-full">
            <Download className="w-4 h-4 text-slate-700 dark:text-[#e9edef]" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center overflow-hidden p-4 min-h-0">
        {esImagen && activo.preview && (
          <img
            src={activo.preview}
            alt=""
            className="max-w-full max-h-full object-contain rounded-lg"
          />
        )}
        {esVideo && (
          <video
            src={activo.preview || activo.url}
            controls
            className="max-w-full max-h-full rounded-lg"
          />
        )}
        {esAudio && (
          <div className="flex flex-col items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-orange-500 flex items-center justify-center">
              <Headphones className="w-10 h-10 text-white" />
            </div>
            <audio
              src={activo.preview || activo.url}
              controls
              className="w-75"
            />
          </div>
        )}
        {esDocumento && infoDoc && (
          <div className="flex flex-col items-center gap-4 bg-slate-100 dark:bg-[#1a2730] rounded-xl p-8 max-w-sm w-full">
            <div
              className={`w-16 h-16 ${infoDoc.color} rounded-xl flex items-center justify-center text-3xl`}
            >
              {infoDoc.icon}
            </div>
            <p className="text-slate-600 dark:text-[#8696a0] text-base">
              No hay vista previa disponible
            </p>
            <p className="text-slate-500 dark:text-[#8696a0] text-sm">
              {formatSize(activo.size)} · {infoDoc.label}
            </p>
          </div>
        )}
      </div>

      <div className="px-4 py-2 shrink-0">
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-[#2a3942] rounded-full px-4 py-2 max-w-2xl mx-auto">
          <input
            ref={inputRef}
            value={texto}
            onChange={(e) => onTextoChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe un mensaje"
            className="flex-1 bg-transparent text-slate-800 dark:text-[#e9edef] text-[15px] outline-none placeholder:text-slate-500 dark:placeholder:text-[#8696a0]"
          />
          <div className="relative">
            <button
              onClick={() => setMostrarEmojis(!mostrarEmojis)}
              className="p-1 hover:bg-slate-200 dark:hover:bg-[#3b4a54] rounded-full"
            >
              <Smile className="w-5 h-5 text-slate-500 dark:text-[#8696a0]" />
            </button>
            {mostrarEmojis && (
              <div className="absolute bottom-12 right-0 z-50">
                <EmojiPicker
                  theme={theme === "dark" ? Theme.DARK : Theme.LIGHT}
                  onEmojiClick={handleEmojiClick}
                  width={320}
                  height={400}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-4 py-2 bg-slate-100 dark:bg-[#1f2c34] shrink-0">
        <div className="flex items-center gap-2">
          {adjuntos.map((adj, i) => {
            const esImg = adj.tipo.startsWith("image/");
            const esAud = adj.tipo.startsWith("audio/");
            const esVid = adj.tipo.startsWith("video/");
            const docInfo = !esImg && !esAud && !esVid ? getIconoTipo(adj.tipo) : null;
            const isActive = i === indiceActivo;
            return (
              <div
                key={i}
                className={`relative group/thumb cursor-pointer ${isActive ? "ring-2 ring-[#06cf9c] rounded-lg" : ""}`}
                onClick={() => onSelectAdjunto(i)}
              >
                {esImg && adj.preview ? (
                  <img
                    src={adj.preview}
                    alt=""
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                ) : esVid ? (
                  <video
                    src={adj.preview || adj.url}
                    muted
                    className="w-12 h-12 rounded-lg object-cover bg-black"
                  />
                ) : esAud ? (
                  <div className="w-12 h-12 rounded-lg bg-orange-500 flex items-center justify-center">
                    <Headphones className="w-5 h-5 text-white" />
                  </div>
                ) : docInfo ? (
                  <div
                    className={`w-12 h-12 rounded-lg ${docInfo.color} flex items-center justify-center text-xl`}
                  >
                    {docInfo.icon}
                  </div>
                ) : null}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuitarAdjunto(i);
                  }}
                  className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-slate-200 dark:bg-[#2a3942] border border-slate-300 dark:border-[#3b4a54] rounded-full flex items-center justify-center opacity-0 group-hover/thumb:opacity-100 transition-opacity"
                >
                  <X className="w-2.5 h-2.5 text-slate-700 dark:text-[#e9edef]" />
                </button>
              </div>
            );
          })}
          <button
            onClick={onAgregarMas}
            className="w-12 h-12 rounded-lg border-2 border-dashed border-[#3b4a54] flex items-center justify-center hover:border-[#8696a0] transition-colors"
          >
            <Plus className="w-5 h-5 text-slate-500 dark:text-[#8696a0]" />
          </button>
        </div>
        <button
          onClick={onEnviar}
          disabled={subiendo}
          className="relative w-12 h-12 rounded-full bg-[#06cf9c] hover:bg-[#05b389] flex items-center justify-center transition-colors disabled:opacity-50"
        >
          <Send className="w-5 h-5 text-[#111b21]" />
          {adjuntos.length > 1 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#06cf9c] border-2 border-[#1f2c34] rounded-full flex items-center justify-center text-[9px] font-bold text-[#111b21]">
              {adjuntos.length}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
