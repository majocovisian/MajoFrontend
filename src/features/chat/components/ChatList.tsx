import * as React from "react";
import {
  MessageSquarePlus,
  Search,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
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
  onNuevaConversacion: () => void;
}

export function ChatList({
  contacts,
  activeChat,
  setActiveChat,
  busqueda,
  setBusqueda,
  title,
  onNuevaConversacion,
}: Props) {
  return (
    <div className="flex h-full w-[344px] shrink-0 flex-col border-r border-slate-200 bg-white text-left dark:border-slate-800 dark:bg-slate-950">
      {/* Header */}
      <div className="shrink-0 border-b border-slate-200 p-5 dark:border-slate-800">
        <div className="mb-5 flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd] dark:text-blue-400">
              Mensajería
            </p>
            <h2 className="mt-1 text-2xl font-black uppercase leading-none text-[#004a99] dark:text-white">
              {title}
            </h2>
          </div>
          <Button
            onClick={onNuevaConversacion}
            title="Nueva conversación"
            size="icon"
            className="h-9 w-9 rounded-full bg-[#004a99] text-white shadow-md hover:bg-[#0061bd] dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <MessageSquarePlus className="h-4 w-4" />
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Buscar conversación..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="h-11 rounded-2xl border-slate-200 bg-slate-50 pl-11 text-sm font-bold dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Lista de Conversaciones */}
      <ScrollArea className="flex-1">
        <div className="space-y-2 p-3">
          {contacts.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 p-8 text-center dark:border-slate-700 dark:bg-slate-900/50">
              <div className="mb-3 rounded-full bg-slate-200 p-3 dark:bg-slate-800">
                <MessageSquarePlus className="h-5 w-5 text-slate-400" />
              </div>
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
                Sin conversaciones
              </p>
              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                Usa el botón + para empezar
              </p>
            </div>
          )}

          {contacts.map((contact) => (
            <button
              key={contact.id}
              onClick={() => setActiveChat(contact)}
              className={`group relative w-full rounded-2xl border p-3 text-left transition-all duration-200 ${
                activeChat?.id === contact.id
                  ? "border-[#004a99]/20 bg-[#004a99]/5 shadow-sm dark:border-blue-500/30 dark:bg-blue-900/20"
                  : "border-transparent hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-700 dark:hover:bg-slate-800/50"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="relative">
                  <Avatar className="h-12 w-12 shrink-0 border border-slate-200 dark:border-slate-700">
                    {contact.avatar ? (
                      <AvatarImage
                        src={contact.avatar}
                        className="object-cover"
                      />
                    ) : null}
                    <AvatarFallback className="bg-[#004a99] text-xs font-black text-white dark:bg-blue-600">
                      {contact.tipo === "equipo" || contact.tipo === "grupo" ? (
                        <UsersRound className="h-5 w-5" />
                      ) : (
                        contact.nombre.substring(0, 2).toUpperCase()
                      )}
                    </AvatarFallback>
                  </Avatar>
                  {contact.online && (
                    <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-950"></span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[13px] font-bold text-slate-900 dark:text-white">
                      {contact.nombre}
                    </p>

                    {/* Badge Unread: Span simple, colores fijos, no afecta dark mode */}
                    {contact.unread ? (
                      <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-black text-white shadow-sm">
                        {contact.unread}
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {contact.cargo ?? contact.canal}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {/* Badge Tipo: Adaptado para dark mode */}
                    <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[9px] font-black uppercase text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {contact.tipo}
                    </span>

                    {contact.puedeHablarConAdmin && (
                      <span className="flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-black uppercase text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                        <ShieldCheck className="mr-1 h-3 w-3" />
                        admin
                      </span>
                    )}
                  </div>

                  <p
                    className={`mt-2 line-clamp-1 text-xs ${contact.unread ? "font-bold text-slate-700 dark:text-slate-200" : "font-medium text-slate-500 dark:text-slate-400"}`}
                  >
                    {contact.lastMessage ?? "Sin mensajes recientes"}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
