"use client";

import type { Adjunto } from "../../types/chat.types";
import { getAbsoluteUrl } from "@/lib/imageCacheBuster";

interface FilePreviewModalProps {
  adjunto: Adjunto | null;
  onClose: () => void;
}

export function FilePreviewModal({ adjunto, onClose }: FilePreviewModalProps) {
  if (!adjunto) return null;

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = getAbsoluteUrl(adjunto.url);
    link.download = adjunto.nombre;
    link.target = "_blank";
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-black/70"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#233138] rounded-xl p-6 max-w-sm w-full mx-4 shadow-2xl border border-slate-200 dark:border-[#2a3942] text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-slate-600 dark:text-[#8696a0] text-sm mb-4">
          Este archivo no se puede previsualizar
        </p>
        <p className="text-slate-800 dark:text-[#e9edef] text-sm mb-6 truncate">{adjunto.nombre}</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 dark:bg-[#2a3942] hover:bg-slate-200 dark:hover:bg-[#3b4a54] text-slate-800 dark:text-[#e9edef] rounded-lg text-sm transition-colors"
          >
            Cerrar
          </button>
          <button
            onClick={handleDownload}
            className="px-4 py-2 bg-[#06cf9c] hover:bg-[#05b389] text-[#111b21] rounded-lg text-sm font-semibold transition-colors"
          >
            Descargar
          </button>
        </div>
      </div>
    </div>
  );
}
