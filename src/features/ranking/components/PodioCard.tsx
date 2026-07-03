import * as React from "react";
import { Trophy, Crown } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface PodioCardProps {
  pos: number;
  nombre: string;
  valor: string;
  avatar: string;
  color: string;
  height: string;
  crown?: boolean;
  delay?: string;
}

export function PodioCard({
  pos,
  nombre,
  valor,
  avatar,
  color,
  height,
  crown = false,
  delay = "0s",
}: PodioCardProps) {
  return (
    <div className="flex flex-col items-center gap-2 group relative">
      <div className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none z-20 flex flex-col items-center">
        <div className="bg-white/90 backdrop-blur-sm text-[#004a99] text-[10px] font-black px-3 py-1 rounded-md shadow-xl border border-white/50 uppercase tracking-widest whitespace-nowrap">
          {pos === 1 ? "¡Líder!" : "Destacado"}
        </div>
        <div className="w-2 h-2 bg-white/90 rotate-45 -mt-1 shadow-xl"></div>
      </div>

      <div
        className="relative transition-transform duration-500 ease-out group-hover:-translate-y-4 group-hover:scale-110 z-10 animate-spin-pause"
        style={{ animationDelay: delay }}
      >
        {crown && (
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 animate-bounce z-20">
            <Crown size={24} className="text-yellow-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.8)]" />
          </div>
        )}
        <div className={`relative rounded-full border-4 ${color} shadow-2xl transition-all duration-500 group-hover:shadow-[0_0_30px_rgba(250,204,21,0.5)]`} style={{ padding: "3px" }}>
          <Avatar className="h-16 w-16">
            <AvatarFallback className={`text-lg font-black ${pos === 1 ? "bg-gradient-to-br from-yellow-400 to-amber-500 text-white" : pos === 2 ? "bg-gradient-to-br from-slate-300 to-slate-400 text-white" : "bg-gradient-to-br from-amber-600 to-amber-700 text-white"}`}>
              {avatar}
            </AvatarFallback>
          </Avatar>
          <div className={`absolute -bottom-1 -right-1 h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-black shadow-md ${pos === 1 ? "bg-yellow-400 text-white" : pos === 2 ? "bg-slate-400 text-white" : "bg-amber-700 text-white"}`}>
            {pos}
          </div>
        </div>
      </div>

      <div className="text-center">
        <p className="text-[11px] font-black text-slate-900 uppercase leading-tight drop-shadow dark:text-white">{nombre}</p>
        <p className={`text-sm font-black mt-0.5 tabular-nums drop-shadow ${pos === 1 ? "text-yellow-300" : pos === 2 ? "text-slate-300" : "text-amber-400"}`}>
          {valor}
        </p>
      </div>

      <div className={`w-28 ${height} rounded-t-2xl flex flex-col items-center justify-center shadow-2xl border-t-2 ${pos === 1 ? "bg-gradient-to-b from-yellow-400 to-amber-500 border-yellow-300" : pos === 2 ? "bg-gradient-to-b from-slate-300 to-slate-400 border-slate-200" : "bg-gradient-to-b from-amber-600 to-amber-700 border-amber-500"}`}>
        <Trophy size={24} className={`${pos === 1 ? "text-white drop-shadow-lg" : "text-white/70"}`} />
        <span className="text-white font-black text-xl mt-1">#{pos}</span>
      </div>
    </div>
  );
}