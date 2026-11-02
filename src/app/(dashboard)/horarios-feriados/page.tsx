// src/app/horarios/page.tsx  (ajusta la carpeta si tu ruta es otra, ej: (private)/horarios)
"use client";

import { TiempoContainer } from "@/features/horarios-feriados/components/TiempoContainer";

export default function TiemposPage() {
  return (
    <div className="relative w-full h-full min-h-screen bg-slate-50 dark:bg-background">
      <TiempoContainer />
    </div>
  );
}
