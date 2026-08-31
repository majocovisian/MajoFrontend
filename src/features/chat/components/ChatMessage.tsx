import * as React from "react";
import Image from "next/image";
import {
  ChevronDown,
  Edit3,
  FileText,
  Image as ImageIcon,
  Pin,
  Trash2,
  CheckCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ChatMessage } from "@/types/chat.types";

interface Props {
  msg: ChatMessage;
  onEdit: (msg: ChatMessage) => void;
  onDelete: (msg: ChatMessage) => void;
  onTogglePin: (id: number) => void;
}

export function ChatMessageItem({ msg, onEdit, onDelete, onTogglePin }: Props) {
  const isMine = msg.remitente === "usuario";

  return (
    <div
      className={`flex w-full mb-4 ${isMine ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`group relative flex max-w-[85%] flex-col md:max-w-[70%]`}
      >
        {/* Indicador Fijado */}
        {msg.fijado && (
          <div
            className={`mb-1.5 flex items-center gap-1 px-3 text-[10px] font-bold uppercase tracking-wide ${isMine ? "justify-end text-indigo-400" : "justify-start text-slate-400 dark:text-slate-500"}`}
          >
            <Pin size={10} /> <span>Fijado</span>
          </div>
        )}

        <div
          className={`relative px-5 py-3 shadow-sm transition-all
            ${
              isMine
                ? // TUS COLORES: Morado #6c74eb + Forma de burbuja con cola abajo-derecha
                  "bg-[#6c74eb] text-white rounded-[24px] rounded-br-[6px]"
                : // ELLOS: Blanco / Gris oscuro + Forma de burbuja con cola abajo-izquierda
                  "bg-white text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 rounded-[24px] rounded-bl-[6px]"
            }`}
        >
          {/* Menú Hover (Solo mis mensajes) */}
          {isMine && !msg.anulado && (
            <div className="absolute -top-3 right-2 z-10 opacity-0 transition-opacity group-hover:opacity-100">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8 rounded-full border border-slate-200 bg-white text-slate-600 shadow-md hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
                  >
                    <ChevronDown size={16} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-40 rounded-xl border-slate-200 p-1 text-xs font-medium shadow-xl dark:border-slate-700 dark:bg-slate-800"
                >
                  <DropdownMenuItem
                    className="cursor-pointer gap-2 rounded-lg px-2 py-2 focus:bg-slate-100 dark:focus:bg-slate-700"
                    onClick={() => onEdit(msg)}
                  >
                    <Edit3 size={14} /> Editar
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer gap-2 rounded-lg px-2 py-2 text-blue-600 focus:bg-blue-50 focus:text-blue-700 dark:text-blue-400 dark:focus:bg-blue-900/30"
                    onClick={() => onTogglePin(msg.id)}
                  >
                    <Pin size={14} /> {msg.fijado ? "Desfijar" : "Fijar"}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer gap-2 rounded-lg px-2 py-2 text-red-600 focus:bg-red-50 focus:text-red-700 dark:text-red-400 dark:focus:bg-red-900/30"
                    onClick={() => onDelete(msg)}
                  >
                    <Trash2 size={14} /> Eliminar
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}

          {/* Contenido */}
          {msg.anulado ? (
            <p className="select-none text-[14.5px] italic opacity-70">
              🚫 Mensaje anulado
            </p>
          ) : (
            <>
              {/* TEXTO: 14.5px, legible, con espacio para la hora */}
              <p className="whitespace-pre-wrap break-words pr-14 pb-1 text-[14.5px] font-medium leading-relaxed">
                {msg.texto}
              </p>

              {/* Adjuntos */}
              {!msg.anulado && msg.adjuntos && msg.adjuntos.length > 0 && (
                <div className="-mx-1 mt-2 space-y-2">
                  {msg.adjuntos.map((adjunto) =>
                    adjunto.type === "imagen" ? (
                      <a
                        key={adjunto.id}
                        href={adjunto.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block overflow-hidden rounded-2xl border border-black/5 dark:border-white/10"
                      >
                        <Image
                          src={adjunto.url}
                          alt={adjunto.name}
                          width={320}
                          height={220}
                          unoptimized
                          className="max-h-64 w-full object-cover"
                        />
                        <div
                          className={`flex items-center gap-2 px-3 py-2 text-[11px] ${isMine ? "bg-black/10 text-white" : "bg-black/5 text-slate-600 dark:bg-white/5 dark:text-slate-300"}`}
                        >
                          <ImageIcon className="h-4 w-4 opacity-70" />
                          <span className="flex-1 truncate">
                            {adjunto.name}
                          </span>
                          <span className="text-[10px] opacity-50">
                            {adjunto.size}
                          </span>
                        </div>
                      </a>
                    ) : adjunto.type === "audio" ? (
                      <div
                        key={adjunto.id}
                        className={`overflow-hidden rounded-2xl p-2 ${isMine ? "bg-black/10" : "bg-black/5 dark:bg-white/5"}`}
                      >
                        <audio
                          controls
                          src={adjunto.url}
                          className="mb-1 h-9 w-full"
                        />
                        <div
                          className={`flex items-center gap-2 text-[11px] ${isMine ? "text-white/90" : "text-slate-600 dark:text-slate-300"}`}
                        >
                          <span className="flex-1 truncate">
                            {adjunto.name}
                          </span>
                          <span className="text-[10px] opacity-70">
                            {adjunto.size}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <a
                        key={adjunto.id}
                        href={adjunto.url}
                        target="_blank"
                        rel="noreferrer"
                        className={`flex items-center gap-2 rounded-2xl border px-3 py-2.5 text-[12px] transition-colors ${isMine ? "border-white/20 bg-white/10 text-white hover:bg-white/20" : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"}`}
                      >
                        <FileText className="h-4 w-4 opacity-70" />
                        <span className="flex-1 truncate font-medium">
                          {adjunto.name}
                        </span>
                        <span className="text-[10px] opacity-50">
                          {adjunto.size}
                        </span>
                      </a>
                    ),
                  )}
                </div>
              )}
            </>
          )}

          {/* Footer: Hora y Check (Absoluto abajo derecha) */}
          <div className="pointer-events-none absolute bottom-2 right-3 flex items-center gap-1.5">
            {msg.editado && (
              <span className="text-[10px] italic opacity-70">editado</span>
            )}
            <span
              className={`text-[11px] font-normal tabular-nums ${isMine ? "text-white/80" : "text-slate-400 dark:text-slate-500"}`}
            >
              {msg.hora}
            </span>
            {isMine && !msg.anulado && (
              <CheckCheck
                size={15}
                className="text-blue-200"
                strokeWidth={2.5}
              />
            )}
          </div>

          {/* Espaciador fantasma para que el texto no choque con la hora */}
          <div className="pointer-events-none h-4 w-full" />
        </div>
      </div>
    </div>
  );
}
