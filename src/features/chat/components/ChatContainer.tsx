"use client";

import * as React from "react";
import { Phone, Video, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useChat } from "../hooks/useChat";
import { ChatList } from "./ChatList";
import { ChatInput } from "./ChatInput";
import { ChatMessageItem } from "./ChatMessage";
import { ChatDetails } from "./ChatDetails";
import { TipoChat } from "@/types/chat.types";

interface Props {
  rol: TipoChat;
}

export function ChatContainer({ rol }: Props) {
  const [mensaje, setMensaje] = React.useState("");
  const {
    contacts,
    activeChat,
    setActiveChat,
    messages,
    busqueda,
    setBusqueda,
    sendMessage,
    anularMessage,
    deleteMessage,
    editandoId,
    setEditandoId,
    scrollRef
  } = useChat(rol);

  const handleEnviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mensaje.trim()) return;
    sendMessage(mensaje);
    setMensaje("");
  };

  const titleSidebar = rol === "admin" ? "Chats" : rol === "supervisor" ? "Equipo" : "Canales";

  return (
    <div className="inset-0 flex bg-white overflow-hidden w-full h-full font-inter">
      {/* 1. SIDEBAR IZQUIERDA */}
      <ChatList 
        contacts={contacts} 
        activeChat={activeChat} 
        setActiveChat={setActiveChat} 
        busqueda={busqueda} 
        setBusqueda={setBusqueda} 
        title={titleSidebar}
      />

      {/* 2. ÁREA CENTRAL */}
      <div className="flex flex-1 flex-col bg-[#fdfdfe] h-full overflow-hidden">
        {/* Header */}
        {activeChat && (
          <div className="flex items-center justify-between px-8 py-5 border-b bg-white shrink-0 shadow-sm z-10 text-left">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12 border-2 border-slate-50 shadow-md">
                <AvatarImage src={activeChat.avatar} />
                <AvatarFallback>{activeChat.nombre[0]}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-[1000] text-slate-900 text-lg uppercase tracking-tight leading-tight">{activeChat.nombre}</p>
                <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase">
                  <div className={`h-2 w-2 rounded-full ${activeChat.online ? "bg-green-500 animate-pulse" : "bg-slate-300"}`} /> 
                  {activeChat.online ? "En línea" : "Desconectado"}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="icon" className="text-slate-400 hover:text-[#6c74eb]"><Phone className="h-5 w-5"/></Button>
              <Button variant="ghost" size="icon" className="text-slate-400 hover:text-[#6c74eb]"><Video className="h-5 w-5"/></Button>
              <Button variant="ghost" size="icon" className="text-slate-400"><MoreVertical className="h-5 w-5"/></Button>
            </div>
          </div>
        )}

        {/* CONTENEDOR DE MENSAJES */}
        <div className="flex-1 overflow-hidden relative">
          <ScrollArea className="h-full px-8" ref={scrollRef}>
            <div className="max-w-4xl mx-auto py-8 space-y-6">
              {messages.map((msg) => (
                <ChatMessageItem 
                  key={msg.id} 
                  msg={msg} 
                  onEdit={(m) => { setEditandoId(m.id); setMensaje(m.texto); }} 
                  onAnular={anularMessage} 
                  onDelete={deleteMessage} 
                />
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* INPUT */}
        <ChatInput 
          mensaje={mensaje} 
          setMensaje={setMensaje} 
          onEnviar={handleEnviar} 
          editandoId={editandoId} 
          cancelarEdicion={() => { setEditandoId(null); setMensaje(""); }} 
        />
      </div>

      {/* 3. INFO DERECHA */}
      <ChatDetails contact={activeChat} />
    </div>
  );
}
