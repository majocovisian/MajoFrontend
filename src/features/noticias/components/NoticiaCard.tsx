import * as React from "react";
import Image from "next/image";
import { Edit3, Eye, Trash2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Noticia } from "@/types/noticia.types";

interface Props {
  news: Noticia;
  isAdmin?: boolean;
  onViewDetails?: (news: Noticia) => void; // Función para abrir el modal flyer
  onEdit?: (news: Noticia) => void;
  onDelete?: (id: number) => void;
  
}

export function NoticiaCard({ news, isAdmin = false, onViewDetails, onEdit, onDelete }: Props) {
  const rawDate = news?.createdAt ? news.createdAt.slice(0, 10) : new Date().toISOString().slice(0, 10);
  const tag = news.tag ?? "ANUNCIO";
  const color = news.color ?? "#004a99";

  const formattedDate = new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${rawDate}T12:00:00`));

  return (
    <div className="group overflow-hidden rounded-[30px] border border-slate-200 bg-white text-left shadow-lg dark:border-slate-700 dark:bg-[#111827] flex flex-col justify-between h-full">
      <div>
        <div className="relative h-44 overflow-hidden bg-slate-100 dark:bg-slate-900">
          {news.imageUrl && (
            <Image 
              src={news.imageUrl} 
              width={640} 
              height={320} 
              unoptimized 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
              alt={news.titulo} 
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
          <Badge className="absolute top-4 left-4 text-white border-none uppercase font-black text-[9px]" style={{ backgroundColor: color }}>
            {tag}
          </Badge>
          <Badge className="absolute right-4 top-4 border-white/20 bg-white/90 text-[9px] font-black uppercase text-slate-900">
            {news.importancia}
          </Badge>
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-[1000] uppercase leading-tight text-slate-900 dark:text-white line-clamp-1">{news.titulo}</h4>
              <p className="mt-1 text-[10px] font-black uppercase text-slate-400">{formattedDate}</p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-black text-slate-600 dark:bg-slate-800 dark:text-slate-[#300]">
              #{news.posicion}
            </span>
          </div>
          <p className="min-h-[36px] text-[11px] font-medium leading-relaxed text-slate-500 dark:text-slate-300 line-clamp-2">
            {news.descripcion}
          </p>
        </div>
      </div>

      <div className="px-5 pb-5 space-y-3">
        {/* Acciones del Card */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          {/* Botón VER DETALLE (Llama a la función que abre el flyer) */}
          <Button 
            onClick={() => onViewDetails?.(news)} 
            variant="outline" 
            className="h-8 rounded-xl text-[10px] font-black uppercase border-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Eye size={13} className="mr-1.5" /> Ver detalle
          </Button>

          {/* Botones Visibles SOLO para ADMIN */}
          {isAdmin && (
            <>
              <Button 
                onClick={() => onEdit?.(news)} 
                variant="outline" 
                className="h-8 rounded-xl text-[10px] font-black uppercase border-blue-200 text-blue-600 hover:bg-blue-50"
              >
                <Edit3 size={13} className="mr-1.5" /> Editar
              </Button>
              <Button 
                onClick={() => onDelete?.(news.id)} 
                variant="outline" 
                className="h-8 rounded-xl text-[10px] font-black uppercase border-red-200 text-red-600 hover:bg-red-50"
              >
                <Trash2 size={13} className="mr-1.5" /> Eliminar
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[10px] font-black uppercase" style={{ color }}>
          <Users size={13} /> Publicado
        </div>
      </div>
    </div>
  );
}