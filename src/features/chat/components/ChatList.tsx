import * as React from "react";
import { Search, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ChatContact } from "@/types/chat.types";

interface Props {
  contacts: ChatContact[];
  activeChat: ChatContact | null;
  setActiveChat: (contact: ChatContact) => void;
  busqueda: string;
  setBusqueda: (value: string) => void;
  title: string;
}

export function ChatList({ contacts, activeChat, setActiveChat, busqueda, setBusqueda, title }: Props) {
  return (
    <div className="flex w-80 flex-col border-r bg-white shrink-0 h-full text-left">
      <div className="p-6 border-b shrink-0">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-[1000] text-slate-900 tracking-tighter uppercase leading-none">{title}</h2>
          <ChevronDown className="h-5 w-5 text-slate-400" />
        </div>
        <div className="relative">
          <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Buscar..." 
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="pl-11 bg-slate-100/80 border-none h-11 rounded-xl font-bold" 
          />
        </div>
      </div>
      <ScrollArea className="flex-1">
        {contacts.map((sup) => (
          <div 
            key={sup.id} 
            onClick={() => setActiveChat(sup)} 
            className={`flex items-center gap-4 p-5 cursor-pointer border-b border-slate-50 transition-all ${activeChat?.id === sup.id ? 'bg-slate-50 border-l-[6px] border-l-[#6c74eb]' : 'hover:bg-slate-50/30'}`}
          >
            <Avatar className="h-14 w-14 border-2 border-white shadow-sm shrink-0">
              <AvatarImage src={sup.avatar} className="object-cover" />
              <AvatarFallback className="font-black bg-[#6c74eb] text-white">{sup.nombre.substring(0,2)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 overflow-hidden">
              <p className="font-black text-[11px] text-slate-900 uppercase truncate">{sup.nombre}</p>
              <p className="text-[10px] text-slate-500 truncate font-bold uppercase">{sup.cargo || "Ver mensajes..."}</p>
            </div>
          </div>
        ))}
      </ScrollArea>
    </div>
  );
}
