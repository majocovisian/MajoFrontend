import * as React from "react";
import Image from "next/image";
import { X, Calendar, Tag, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Noticia } from "@/types/noticia.types";

interface FlyerModalProps {
  open: boolean;
  onClose: () => void;
  noticia: Noticia | null;
}

export function FlyerNoticiaModal({ open, onClose, noticia }: FlyerModalProps) {
  if (!open || !noticia) return null;

  const rawDate = noticia?.createdAt ? noticia.createdAt.slice(0, 10) : new Date().toISOString().slice(0, 10);
  const formattedDate = new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(`${rawDate}T12:00:00`));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg overflow-hidden rounded-[32px] bg-white shadow-2xl dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
        
        {/* Botón Cerrar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md hover:bg-black/90 transition-all"
        >
          <X size={18} />
        </button>

        {/* Encabezado Visual / Poster Flyer */}
        <div className="relative h-64 w-full overflow-hidden bg-slate-900">
          {noticia.imageUrl ? (
            <Image
              src={noticia.imageUrl}
              alt={noticia.titulo}
              fill
              unoptimized
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-600 to-slate-900 text-white font-black text-xl">
              ANUNCIO
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          
          <div className="absolute bottom-4 left-6 right-6 space-y-2">
            <div className="flex gap-2">
              <Badge className="text-white border-none uppercase font-black text-[10px]" style={{ backgroundColor: noticia.color }}>
                {noticia.tag}
              </Badge>
              <Badge className="border-white/20 bg-white/90 text-[10px] font-black uppercase text-slate-900">
                {noticia.importancia}
              </Badge>
            </div>
            <h2 className="text-2xl font-[1000] uppercase text-white leading-tight drop-shadow-md">
              {noticia.titulo}
            </h2>
          </div>
        </div>

        {/* Contenido Completo del Flyer */}
        <div className="p-6 space-y-5">
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase">
            <Calendar size={14} /> {formattedDate}
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Detalles de la Publicación</h3>
            <p className="text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">
              {noticia.descripcion}
            </p>
          </div>

          <div className="pt-2">
            <Button
              onClick={onClose}
              className="w-full h-11 rounded-2xl font-black uppercase text-xs tracking-wider bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 shadow-lg"
            >
              Entendido / Cerrar
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
}