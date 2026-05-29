import * as React from "react";
import { Search, ShieldCheck, UsersRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { ChatContact } from "@/types/chat.types";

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
    <div className="flex h-full w-[344px] shrink-0 flex-col border-r border-slate-200 bg-white text-left">
      <div className="shrink-0 border-b border-slate-200 p-5">
        <div className="mb-5">
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd]">Mensajería</p>
          <h2 className="mt-1 text-2xl font-black uppercase leading-none text-[#004a99]">{title}</h2>
        </div>
        <div className="relative">
          <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Buscar contacto, equipo o canal..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="h-11 rounded-2xl border-slate-200 bg-slate-50 pl-11 text-sm font-bold"
          />
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="space-y-2 p-3">
          {contacts.map((contact) => (
            <button
              key={contact.id}
              onClick={() => setActiveChat(contact)}
              className={`w-full rounded-3xl border p-3 text-left transition-all ${
                activeChat?.id === contact.id
                  ? "border-[#004a99]/30 bg-[#004a99]/5 shadow-sm"
                  : "border-transparent hover:border-slate-200 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-start gap-3">
                <Avatar className="h-12 w-12 shrink-0 border border-slate-200">
                  {contact.avatar ? <AvatarImage src={contact.avatar} className="object-cover" /> : null}
                  <AvatarFallback className="bg-[#004a99] text-xs font-black text-white">
                    {contact.tipo === "equipo" ? <UsersRound className="h-5 w-5" /> : contact.nombre.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[12px] font-black uppercase text-slate-900">{contact.nombre}</p>
                    {contact.unread ? <Badge className="h-5 min-w-5 rounded-full bg-red-500 px-1 text-[10px] font-black text-white hover:bg-red-500">{contact.unread}</Badge> : null}
                  </div>
                  <p className="mt-1 truncate text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    {contact.cargo ?? contact.canal}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[9px] font-black uppercase text-slate-500 hover:bg-white">
                      {contact.tipo}
                    </Badge>
                    {contact.puedeHablarConAdmin && (
                      <Badge className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-black uppercase text-emerald-700 hover:bg-emerald-50">
                        <ShieldCheck className="mr-1 h-3 w-3" />
                        admin
                      </Badge>
                    )}
                  </div>
                  <p className="mt-2 line-clamp-1 text-xs font-medium text-slate-500">{contact.lastMessage ?? "Sin mensajes recientes"}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
