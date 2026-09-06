"use client";

import { ChatContainer } from "@/features/chat/components/ChatContainer";
import { useClientRole } from "@/features/layout/hooks/useClientRole";

export default function ChatPage() {
  const storedRole = useClientRole();

  if (!storedRole) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#111b21]">
        <div className="text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#06cf9c] border-t-transparent mx-auto" />
          <p className="mt-4 text-[#8696a0] font-medium uppercase text-[10px] tracking-widest">
            Cargando Chat...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[calc(100vh-64px)] overflow-hidden">
      <ChatContainer />
    </div>
  );
}
