"use client";

import { useEffect } from "react";
import { getChatSocket } from "../services/chatSocket";

export function useChatPresence(userId: number | string | null | undefined) {
  useEffect(() => {
    if (!userId) return;
    getChatSocket();
  }, [userId]);
}
