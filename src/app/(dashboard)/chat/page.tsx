"use client";

import { useEffect, useState } from "react";
import { ChatContainer } from "@/features/chat/components/ChatContainer";
import { TipoChat } from "@/types/chat.types";

export default function ChatPage() {
  const [role] = useState<TipoChat>(() => {
    if (typeof window === "undefined") return "empleado";
    const stored = localStorage.getItem("userRole")?.toLowerCase();
    return (stored === "admin" || stored === "supervisor") ? (stored as TipoChat) : "empleado";
  });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-full w-full items-center justify-center font-inter bg-white">
        <div className="text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#6c74eb] border-t-transparent mx-auto"></div>
          <p className="mt-4 text-slate-400 font-black uppercase text-[10px] tracking-widest leading-none">Cargando Chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[calc(100vh-64px)] overflow-hidden">
      <ChatContainer rol={role} />
    </div>
  );
}