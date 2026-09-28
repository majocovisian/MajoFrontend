"use client";
import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  UserRound,
  History,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { getUrlImagen } from "@/lib/imagen";
import type { HistorialBanoItem } from "@/types/bano.types";

const PAGE_SIZE = 8;

function formatoTranscurrido(segundos: number): string {
  const total = Math.max(0, Math.floor(segundos));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function Avatar({ src, alt }: { src: string | null; alt: string }) {
  const [error, setError] = useState(false);
  const url = getUrlImagen(src);

  if (!url || error) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#004a99]/10 text-[#004a99] dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]">
        <UserRound className="h-5 w-5" />
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={alt}
      className="h-10 w-10 shrink-0 rounded-full object-cover"
      onError={() => setError(true)}
    />
  );
}

interface HistorialBanoModalProps {
  historial: HistorialBanoItem[];
  loading: boolean;
}

export function HistorialBanoModal({
  historial,
  loading,
}: HistorialBanoModalProps) {
  const [open, setOpen] = useState(false);
  const [, forceTick] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  // El backend ya ordena por hora_inicio desc (lo más reciente primero),
  // así que la página 1 siempre muestra los registros más nuevos y la
  // última página los más antiguos del día.
  useEffect(() => {
    setCurrentPage(1);
  }, [historial.length]);

  useEffect(() => {
    if (!open) return;
    const hayActivos = historial.some((h) => h.en_curso);
    if (!hayActivos) return;
    const iv = setInterval(() => forceTick((t) => t + 1), 1000);
    return () => clearInterval(iv);
  }, [historial, open]);

  const totalPages = Math.max(1, Math.ceil(historial.length / PAGE_SIZE));
  const paginaActual = Math.min(currentPage, totalPages);

  const historialPagina = useMemo(() => {
    const inicio = (paginaActual - 1) * PAGE_SIZE;
    return historial.slice(inicio, inicio + PAGE_SIZE);
  }, [historial, paginaActual]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex h-10 items-center gap-2 rounded-full bg-[#004a99] px-4 text-[10px] font-black uppercase text-white shadow-sm hover:bg-[#0061bd]">
          <History size={16} />
          Historial de Baño
        </Button>
      </DialogTrigger>
      <DialogContent className="!w-[92vw] !max-w-2xl max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:p-7">
        <DialogHeader className="border-b border-slate-200 pb-5 text-left dark:border-slate-700">
          <DialogTitle className="flex items-center gap-2 text-xl font-black uppercase text-slate-900 dark:text-white">
            <History className="h-5 w-5 text-[#004a99] dark:text-[#5C9DFF]" />
            Historial de Baño — Hoy
          </DialogTitle>
          <DialogDescription>
            Los registros más recientes aparecen primero.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Cargando historial...
          </div>
        ) : historial.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Nadie ha usado el baño hoy todavía.
          </div>
        ) : (
          <div className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
            {historialPagina.map((item) => {
              const transcurrido = item.en_curso
                ? Math.floor(
                    (Date.now() - new Date(item.hora_inicio).getTime()) /
                      1000,
                  )
                : item.duracion_segundos;
              return (
                <div key={item.id} className="flex items-center gap-4 px-1 py-3">
                  <Avatar src={item.foto_perfil} alt={item.nombre_completo} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-black text-slate-900 dark:text-white">
                      {item.nombre_completo}
                    </p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                      {item.rol}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p
                      className={`text-sm font-black tabular-nums ${
                        item.en_curso
                          ? "text-red-600 dark:text-red-400"
                          : "text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {formatoTranscurrido(transcurrido)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.bano_nombre}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between gap-4 border-t border-slate-200 pt-4 dark:border-slate-700">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {historial.length} registro{historial.length === 1 ? "" : "s"}
            </p>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 border-slate-200 dark:border-slate-700 dark:bg-slate-900"
                onClick={() => setCurrentPage(1)}
                disabled={paginaActual === 1}
                title="Más reciente"
              >
                <ChevronsLeft size={15} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 border-slate-200 dark:border-slate-700 dark:bg-slate-900"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={paginaActual === 1}
                title="Página anterior"
              >
                <ChevronLeft size={15} />
              </Button>

              <span className="mx-2 whitespace-nowrap text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Página {paginaActual} de {totalPages}
              </span>

              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 border-slate-200 dark:border-slate-700 dark:bg-slate-900"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={paginaActual === totalPages}
                title="Página siguiente"
              >
                <ChevronRight size={15} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 border-slate-200 dark:border-slate-700 dark:bg-slate-900"
                onClick={() => setCurrentPage(totalPages)}
                disabled={paginaActual === totalPages}
                title="Más antiguo"
              >
                <ChevronsRight size={15} />
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
