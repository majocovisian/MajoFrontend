import * as React from "react";
import Image from "next/image";
import { ChevronDown, Edit3, FileText, Image as ImageIcon, Undo2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChatMessage } from "@/types/chat.types";

interface Props {
  msg: ChatMessage;
  onEdit: (msg: ChatMessage) => void;
  onAnular: (id: number) => void;
  onDelete: (msg: ChatMessage) => void;
}

export function ChatMessageItem({ msg, onEdit, onAnular, onDelete }: Props) {
  const isMine = msg.remitente === "usuario";

  return (
    <div className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
      <div className={`group relative p-4 rounded-[22px] max-w-md shadow-sm transition-all ${
        isMine ? "bg-[#6c74eb] text-white rounded-br-none" : "bg-white border border-slate-200 text-slate-700 rounded-bl-none"
      }`}>
        
        {isMine && !msg.anulado && (
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-all">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6 text-current/40 hover:text-current hover:bg-transparent p-0">
                  <ChevronDown size={16} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="font-bold text-[10px] uppercase rounded-xl">
                <DropdownMenuItem className="gap-2" onClick={() => onEdit(msg)}><Edit3 size={12}/> Editar</DropdownMenuItem>
                <DropdownMenuItem className="gap-2 text-orange-500" onClick={() => onAnular(msg.id)}><Undo2 size={12}/> Anular</DropdownMenuItem>
                <DropdownMenuItem className="gap-2 text-red-500" onClick={() => onDelete(msg)}><Trash2 size={12}/> Eliminar</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}

        <p className={`text-left text-[13px] font-bold ${msg.anulado ? 'italic opacity-60' : ''}`}>{msg.texto}</p>
        {!msg.anulado && msg.adjuntos && msg.adjuntos.length > 0 && (
          <div className="mt-3 space-y-2">
            {msg.adjuntos.map((adjunto) => (
              adjunto.type === "imagen" ? (
                <a key={adjunto.id} href={adjunto.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-2xl">
                  <Image src={adjunto.url} alt={adjunto.name} width={320} height={220} unoptimized className="max-h-64 w-full object-cover" />
                  <span className={`flex items-center gap-2 px-3 py-2 text-[10px] font-black uppercase ${isMine ? "bg-white/10 text-white" : "bg-slate-50 text-slate-600"}`}>
                    <ImageIcon className="h-4 w-4" />
                    <span className="min-w-0 flex-1 truncate">{adjunto.name}</span>
                    <span className="opacity-60">{adjunto.size}</span>
                  </span>
                </a>
              ) : (
                <a
                  key={adjunto.id}
                  href={adjunto.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-[10px] font-black uppercase ${
                    isMine ? "border-white/20 bg-white/10 text-white" : "border-slate-200 bg-slate-50 text-slate-600"
                  }`}
                >
                  <FileText className="h-4 w-4" />
                  <span className="min-w-0 flex-1 truncate">{adjunto.name}</span>
                  <span className="opacity-60">{adjunto.size}</span>
                </a>
              )
            ))}
          </div>
        )}
        <div className="flex items-center justify-end gap-1 mt-1">
          {msg.editado && <span className="text-[7px] font-black uppercase opacity-40 italic">Editado</span>}
          <p className="text-[9px] font-black uppercase opacity-50 text-right">{msg.hora}</p>
        </div>
      </div>
    </div>
  );
}
