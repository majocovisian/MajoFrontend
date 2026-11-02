"use client";
import { useSearchParams } from "next/navigation";

export function AvisoSesionExpirada() {
  const params = useSearchParams();
  if (params.get("sesion") !== "expirada") return null;
  return (
    <div className="mb-5 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs font-bold text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-300">
      Tu sesión expiró por inactividad. Inicia sesión nuevamente.
    </div>
  );
}
