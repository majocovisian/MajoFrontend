import * as React from "react";
import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Noticia } from "@/types/noticia.types";

interface Props {
  news: Noticia;
}

export function NoticiaCard({ news }: Props) {
  return (
    <div className="bg-white rounded-[35px] overflow-hidden border border-slate-200 shadow-lg group text-left">
      <div className="relative h-40 overflow-hidden">
        <img src={news.imageUrl} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" alt={news.titulo} />
        <Badge className="absolute top-4 left-4 text-white border-none uppercase font-black text-[9px]" style={{backgroundColor: news.color}}>{news.tag}</Badge>
      </div>
      <div className="p-6 space-y-3">
        <h4 className="text-slate-900 font-[1000] text-md uppercase leading-tight">{news.titulo}</h4>
        <p className="text-[11px] text-slate-500 leading-relaxed font-medium">{news.descripcion}</p>
        <div className="flex items-center gap-2 font-black text-[10px] uppercase" style={{color: news.color}}><Users size={14}/> {news.createdAt ? "Reciente" : ""}</div>
      </div>
    </div>
  );
}
