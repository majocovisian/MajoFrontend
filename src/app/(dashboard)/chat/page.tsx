"use client";

import { ChatContainer } from "@/features/chat/components/ChatContainer";
import { useClientRole } from "@/features/layout/hooks/useClientRole";
import { TipoChat } from "@/types/chat.types";

export default function ChatPage() {
  const storedRole = useClientRole();
  const role: TipoChat =
    storedRole === "admin" || storedRole === "supervisor"
      ? storedRole
      : "empleado";

  if (!storedRole) {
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
