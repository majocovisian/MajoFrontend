// src/features/banos/components/HistorialBanoHoy.tsx
"use client";
import { useEffect, useState } from "react";
import { UserRound, History } from "lucide-react";
import { getUrlImagen } from "@/lib/imagen";
import type { HistorialBanoItem } from "@/types/bano.types";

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

interface HistorialBanoHoyProps {
  historial: HistorialBanoItem[];
  loading: boolean;
}

export function HistorialBanoHoy({ historial, loading }: HistorialBanoHoyProps) {
  const [, forceTick] = useState(0);

  // Recalcula el tiempo transcurrido de los turnos en curso cada segundo
  useEffect(() => {
    const hayActivos = historial.some((h) => h.en_curso);
    if (!hayActivos) return;
    const iv = setInterval(() => forceTick((t) => t + 1), 1000);
    return () => clearInterval(iv);
  }, [historial]);

  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <History className="h-5 w-5 text-[#004a99] dark:text-blue-400" />
        <h2 className="text-lg font-black text-slate-900 dark:text-white">
          Historial de Baño — Hoy
        </h2>
      </div>

      {loading ? (
        <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Cargando historial...
        </div>
      ) : historial.length === 0 ? (
        <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Nadie ha usado el baño hoy todavía.
        </div>
      ) : (
        <div className="max-h-[420px] divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
          {historial.map((item) => {
            const transcurrido = item.en_curso
              ? Math.floor(
                  (Date.now() - new Date(item.hora_inicio).getTime()) / 1000,
                )
              : item.duracion_segundos;
            return (
              <div key={item.id} className="flex items-center gap-4 px-5 py-3">
                <Avatar src={item.foto_perfil} alt={item.nombre_completo} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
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
    </div>
  );
}
