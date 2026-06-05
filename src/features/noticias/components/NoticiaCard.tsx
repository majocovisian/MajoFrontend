import * as React from "react";
import Image from "next/image";
import { Edit3, Eye, Trash2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Noticia } from "@/types/noticia.types";

interface Props {
  news: Noticia;
  isAdmin?: boolean;
  onViewRequirements: (news: Noticia) => void;
  onEdit?: (news: Noticia) => void;
  onDelete?: (id: number) => void;
}

export function NoticiaCard({ news, isAdmin = false, onViewRequirements, onEdit, onDelete }: Props) {
  const formattedDate = new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${news.createdAt.slice(0, 10)}T12:00:00`));

  return (
    <div className="group overflow-hidden rounded-[30px] border border-slate-200 bg-white text-left shadow-lg dark:border-slate-700 dark:bg-[#111827]">
      <div className="relative h-48 overflow-hidden bg-slate-100 dark:bg-slate-900">
        {news.imageUrl && (
          <Image src={news.imageUrl} width={640} height={320} unoptimized className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" alt={news.titulo} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
        <Badge className="absolute top-4 left-4 text-white border-none uppercase font-black text-[9px]" style={{backgroundColor: news.color}}>{news.tag}</Badge>
        <Badge className="absolute right-4 top-4 border-white/20 bg-white/90 text-[9px] font-black uppercase text-slate-900">
          {news.importancia}
        </Badge>
      </div>
      <div className="p-6 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h4 className="text-md font-[1000] uppercase leading-tight text-slate-900 dark:text-white">{news.titulo}</h4>
            <p className="mt-1 text-[10px] font-black uppercase text-slate-400">{formattedDate}</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-black text-slate-600 dark:bg-slate-800 dark:text-slate-300">#{news.posicion}</span>
        </div>
        <p className="min-h-[42px] text-[12px] font-medium leading-relaxed text-slate-500 dark:text-slate-300">{news.descripcion}</p>
        <div className="flex flex-wrap items-center gap-2 pt-2">
          <Button onClick={() => onViewRequirements(news)} variant="outline" className="h-9 rounded-xl text-[10px] font-black uppercase">
            <Eye size={14} className="mr-2" /> Requisitos
          </Button>
          {isAdmin && (
            <>
              <Button onClick={() => onEdit?.(news)} variant="outline" className="h-9 rounded-xl text-[10px] font-black uppercase">
                <Edit3 size={14} className="mr-2" /> Editar
              </Button>
              <Button onClick={() => onDelete?.(news.id)} variant="outline" className="h-9 rounded-xl text-[10px] font-black uppercase text-red-600 hover:text-red-700">
                <Trash2 size={14} className="mr-2" /> Eliminar
              </Button>
            </>
          )}
        </div>
        <div className="flex items-center gap-2 pt-1 text-[10px] font-black uppercase" style={{color: news.color}}><Users size={14}/> Publicado</div>
      </div>
    </div>
  );
}
