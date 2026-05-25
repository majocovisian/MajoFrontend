import * as React from "react";
import { ChevronDown, Edit3, Undo2, Trash2 } from "lucide-react";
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
  onDelete: (id: number) => void;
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
                <DropdownMenuItem className="gap-2 text-red-500" onClick={() => onDelete(msg.id)}><Trash2 size={12}/> Eliminar</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}

        <p className={`text-[13px] font-bold text-left ${msg.anulado ? 'italic opacity-60' : ''}`}>{msg.texto}</p>
        <div className="flex items-center justify-end gap-1 mt-1">
          {msg.editado && <span className="text-[7px] font-black uppercase opacity-40 italic">Editado</span>}
          <p className="text-[9px] font-black uppercase opacity-50 text-right">{msg.hora}</p>
        </div>
      </div>
    </div>
  );
}
