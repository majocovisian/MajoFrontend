"use client";
import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Calendar, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Noticia } from "@/types/noticia.types";

interface Props {
    anuncios: Noticia[];
    isLoading?: boolean;
    onViewDetails?: (anuncio: Noticia) => void;
}

export function AnuncioCarrusel({ anuncios, isLoading, onViewDetails }: Props) {
    const [currentIndex, setCurrentIndex] = React.useState(0);
    const [isPaused, setIsPaused] = React.useState(false);

    const anunciosOrdenados = React.useMemo(() => {
        if (!anuncios || !Array.isArray(anuncios) || anuncios.length === 0) return [];
        const hoyStr = new Date().toISOString().split("T")[0];
        return anuncios
            .filter((n) => {
                if (n.activa === false) return false;
                if (!n.fechaVencimiento) return true;
                const fVencStr = new Date(n.fechaVencimiento).toISOString().split("T")[0];
                return fVencStr >= hoyStr;
            })
            .sort((a, b) => {
                const prioMap: Record<string, number> = { Alta: 1, Media: 2, Baja: 3 };
                const prioA = prioMap[a.importancia] ?? 2;
                const prioB = prioMap[b.importancia] ?? 2;
                if (prioA !== prioB) return prioA - prioB;

                if (a.fechaVencimiento && b.fechaVencimiento) {
                    return new Date(a.fechaVencimiento).getTime() - new Date(b.fechaVencimiento).getTime();
                }
                return 0;
            });
    }, [anuncios]);

    React.useEffect(() => {
        if (isPaused || anunciosOrdenados.length <= 1) return;
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % anunciosOrdenados.length);
        }, 3000);
        return () => clearInterval(interval);
    }, [isPaused, anunciosOrdenados.length]);

    const nextSlide = React.useCallback(() => {
        setCurrentIndex((prev) => (prev + 1) % anunciosOrdenados.length);
    }, [anunciosOrdenados.length]);

    const prevSlide = React.useCallback(() => {
        setCurrentIndex((prev) => (prev - 1 + anunciosOrdenados.length) % anunciosOrdenados.length);
    }, [anunciosOrdenados.length]);

    if (isLoading) {
        return (
            <div className="relative h-[420px] w-full overflow-hidden rounded-3xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        );
    }

    if (!anunciosOrdenados.length) {
        return (
            <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-20 h-20 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center mb-4">
                    <AlertCircle size={36} className="text-slate-400" />
                </div>
                <h3 className="text-xl font-black uppercase text-slate-700 dark:text-slate-300 mb-2">
                    No hay anuncios por el momento
                </h3>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 max-w-md">
                    Pronto publicaremos nuevas actualizaciones y comunicados importantes. ¡Mantente atento!
                </p>
            </div>
        );
    }

    const anuncioActual = anunciosOrdenados[currentIndex];

    return (
        <div
            className="relative h-[420px] w-full overflow-hidden rounded-3xl shadow-2xl group"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            <div className="absolute inset-0">
                {anuncioActual.imageUrl ? (
                    <Image
                        src={anuncioActual.imageUrl}
                        alt={anuncioActual.titulo}
                        fill
                        sizes="100vw"
                        className="object-cover transition-transform duration-700"
                        unoptimized
                        priority={currentIndex === 0}
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#004a99] via-[#0061bd] to-[#0089bd]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
            </div>

            <div className="relative z-10 h-full flex flex-col justify-end py-8 pl-20 pr-20 text-white">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                    <Badge className="bg-[#004a99] hover:bg-[#004a99] text-white border-none text-[10px] font-black uppercase px-3 py-1">
                        {anuncioActual.tag || anuncioActual.categoria || "Comunicado"}
                    </Badge>
                    <Badge className="bg-white/20 backdrop-blur-md hover:bg-white/20 text-white border-white/30 text-[10px] font-black uppercase px-3 py-1">
                        Prioridad {anuncioActual.importancia}
                    </Badge>
                    {anuncioActual.fechaVencimiento && (
                        <span className="flex items-center gap-1.5 text-[10px] font-bold text-amber-300 bg-amber-500/20 backdrop-blur-md px-3 py-1 rounded-full">
                            <AlertCircle size={12} />
                            Vence: {new Date(anuncioActual.fechaVencimiento).toLocaleDateString("es-ES")}
                        </span>
                    )}
                </div>

                <h2 className="text-3xl md:text-4xl font-[1000] uppercase leading-tight mb-3 drop-shadow-lg">
                    {anuncioActual.titulo}
                </h2>
                <p className="text-sm md:text-base font-medium text-white/90 line-clamp-2 max-w-3xl mb-6">
                    {anuncioActual.descripcion}
                </p>

                <div className="flex flex-wrap items-center gap-4">
                    <Button
                        onClick={() => onViewDetails?.(anuncioActual)}
                        className="bg-white text-[#004a99] hover:bg-white/90 font-black uppercase text-xs rounded-xl px-6 h-11 shadow-lg dark:bg-slate-100 dark:text-slate-900"
                    >
                        Ver detalle completo
                    </Button>
                    <div className="flex items-center gap-2 text-xs font-bold text-white/80">
                        <Calendar size={14} />
                        Publicado: {new Date(anuncioActual.createdAt || "").toLocaleDateString("es-ES")}
                    </div>
                </div>
            </div>

            {/* ✅ FLECHAS SIEMPRE VISIBLES */}
            {anunciosOrdenados.length > 1 && (
                <>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            prevSlide();
                        }}
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white flex items-center justify-center hover:bg-white/30 hover:scale-110 transition-all z-20"
                        aria-label="Anterior"
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            nextSlide();
                        }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white flex items-center justify-center hover:bg-white/30 hover:scale-110 transition-all z-20"
                        aria-label="Siguiente"
                    >
                        <ChevronRight size={24} />
                    </button>

                    {/* Indicadores */}
                    <div className="absolute bottom-4 right-8 flex gap-2 z-20">
                        {anunciosOrdenados.map((_, index) => (
                            <button
                                key={index}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setCurrentIndex(index);
                                }}
                                className={`h-2 rounded-full transition-all duration-300 ${index === currentIndex
                                    ? "w-8 bg-white"
                                    : "w-2 bg-white/40 hover:bg-white/60"
                                    }`}
                                aria-label={`Ir al anuncio ${index + 1}`}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}