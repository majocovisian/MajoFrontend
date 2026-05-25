import * as React from "react";
import { Bell, Settings, Phone, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatContact } from "@/types/chat.types";

interface Props {
  contact: ChatContact | null;
}

export function ChatDetails({ contact }: Props) {
  if (!contact) return null;

  return (
    <div className="hidden xl:flex w-[320px] flex-col border-l bg-white p-8 shrink-0 h-full overflow-hidden text-left">
      <div className="flex justify-between items-center mb-8 shrink-0">
        <Button variant="outline" size="icon" className="rounded-full h-9 w-9 text-slate-400 shadow-sm"><Bell className="h-4 w-4"/></Button>
        <span className="text-[10px] font-black text-slate-900 uppercase text-right leading-none">Detalles del<br/>Contacto</span>
        <Button variant="outline" size="icon" className="rounded-full h-9 w-9 text-slate-400 shadow-sm"><Settings className="h-4 w-4"/></Button>
      </div>
      <ScrollArea className="flex-1">
        <div className="flex flex-col items-center mb-8 text-center">
          <Avatar className="h-28 w-28 border-[5px] border-slate-50 shadow-2xl mb-4">
            <AvatarImage src={contact.avatar} className="object-cover" />
            <AvatarFallback>{contact.nombre[0]}</AvatarFallback>
          </Avatar>
          <h3 className="font-[1000] text-slate-900 uppercase text-xl tracking-tight leading-none mb-1">{contact.nombre}</h3>
          <span className={`text-[10px] font-black uppercase tracking-widest ${contact.online ? "text-green-500" : "text-slate-400"}`}>
            {contact.online ? "Activo ✓" : "Desconectado"}
          </span>
        </div>
        <div className="space-y-3 mb-8">
          <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-sm">
            <Phone className="h-4 w-4 text-slate-400" />
            <span className="text-[11px] font-black text-slate-700">{contact.phone || "+51 900 000 000"}</span>
          </div>
          <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-sm">
            <FileText className="h-4 w-4 text-slate-400" />
            <span className="text-[11px] font-black text-slate-700 truncate lowercase">{contact.email || `${contact.id}@majo.com`}</span>
          </div>
        </div>
        <div className="flex flex-col">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Notas Internas:</p>
          <textarea 
            className="w-full h-32 bg-slate-50 rounded-2xl p-4 text-[11px] font-bold text-slate-600 border-none resize-none shadow-inner" 
            placeholder="Escribe una nota..."
          />
        </div>
      </ScrollArea>
    </div>
  );
}
