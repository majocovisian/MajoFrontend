import * as React from "react";
import Image from "next/image";
import { Sparkles, FileText, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Noticia } from "@/types/noticia.types";

interface NoticiaBannerProps {
  noticias: Noticia[];
  onVerBases: (noticia: Noticia) => void;
}

export const NoticiaBanner = ({ noticias, onVerBases }: NoticiaBannerProps) => {
  const noticiaDestacada = React.useMemo(() => {
    if (!noticias || noticias.length === 0) return null;

    // Obtener fecha actual en formato local YYYY-MM-DD
    const hoy = new Date();
    const hoyStr = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;

   // 1. Filtrar noticias vigentes (activas y sin vencer)
    const noticiasVigentes = noticias.filter((n) => {
      const estaActiva = n.activa !== false;
      if (!estaActiva) return false;

      if (!n.fechaVencimiento) return true;

      const fechaVencStr = n.fechaVencimiento.includes("T")
        ? n.fechaVencimiento.split("T")[0]
        : n.fechaVencimiento;

      return fechaVencStr >= hoyStr;
    });

    if (noticiasVigentes.length === 0) return null;

    // 2. Ordenar para que el anuncio recién creado aparezca primero
    return noticiasVigentes.sort((a, b) => {
      if (a.createdAt && b.createdAt) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return (b.id ?? 0) - (a.id ?? 0);
    })[0];
  }, [noticias]);

  if (!noticiaDestacada) return null;

  return (
    <div className="relative flex-1 overflow-hidden rounded-[32px] bg-gradient-to-br from-[#003B7A] via-[#004a99] to-[#0061bd] p-8 text-white shadow-xl">
      {/* Fondo con imagen o patrón si existe */}
      {noticiaDestacada.imageUrl && (
        <div className="absolute inset-0 z-0 opacity-20 transition-opacity duration-500 hover:opacity-30">
          <Image
            src={noticiaDestacada.imageUrl}
            alt={noticiaDestacada.titulo}
            fill
            className="object-cover"
            unoptimized
          />
        </div>
      )}

      <div className="relative z-10 flex h-full flex-col justify-between space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 items-center gap-1.5 rounded-full bg-amber-400/20 px-3.5 text-[10px] font-black uppercase text-amber-300 backdrop-blur-md">
              <Sparkles size={13} className="animate-pulse" /> Destacado
            </span>
            <Badge className="border-none bg-white/20 px-3 py-1 text-[9px] font-black uppercase tracking-wider text-white backdrop-blur-md">
              Prioridad {noticiaDestacada.importancia}
            </Badge>
          </div>

          {noticiaDestacada.fechaVencimiento && (
            <span className="flex items-center gap-1 text-[11px] font-bold text-blue-100">
              <AlertCircle size={14} className="text-amber-300" />
              Vence: {noticiaDestacada.fechaVencimiento.split("T")[0]}
            </span>
          )}
        </div>

        <div>
          <h2 className="text-2xl font-[1000] uppercase tracking-tight text-white md:text-3xl lg:text-4xl leading-tight">
            {noticiaDestacada.titulo}
          </h2>
          <p className="mt-3 line-clamp-3 text-sm font-medium leading-relaxed text-blue-100/90 max-w-2xl">
            {noticiaDestacada.descripcion}
          </p>
        </div>

        <div className="flex items-center gap-4 pt-2">
          {noticiaDestacada.requisitos && noticiaDestacada.requisitos.length > 0 ? (
            <button
              onClick={() => onVerBases(noticiaDestacada)}
              className="flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-xs font-black uppercase tracking-wider text-[#004a99] shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
              <FileText size={16} /> Ver Bases y Requisitos
            </button>
          ) : (
            <button
              onClick={() => onVerBases(noticiaDestacada)}
              className="flex items-center gap-2 rounded-2xl bg-white/10 border border-white/20 px-6 py-3 text-xs font-black uppercase tracking-wider text-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              Ver Detalle
            </button>
          )}
        </div>
      </div>
    </div>
  );
};