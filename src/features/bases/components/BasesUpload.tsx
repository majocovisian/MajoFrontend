"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CloudUpload, Database, FileSpreadsheet } from "lucide-react";
import { cn } from "@/lib/utils";
import { EXTENSIONES_ACEPTADAS } from "../lib/leerExcelBase";

type BasesUploadProps = {
  error: string | null;
  onSubir: (archivo: File) => void;
};

export function BasesUpload({ error, onSubir }: BasesUploadProps) {
  const [arrastrando, setArrastrando] = useState(false);

  // Se escucha en toda la ventana: el archivo se puede soltar en cualquier parte de la pantalla.
  useEffect(() => {
    const arrastrar = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes("Files")) return;
      e.preventDefault();
      setArrastrando(true);
    };
    const salir = (e: DragEvent) => e.relatedTarget === null && setArrastrando(false);
    const soltar = (e: DragEvent) => {
      const nuevo = e.dataTransfer?.files[0];
      if (!nuevo) return;
      e.preventDefault();
      setArrastrando(false);
      onSubir(nuevo);
    };
    window.addEventListener("dragover", arrastrar);
    window.addEventListener("dragleave", salir);
    window.addEventListener("drop", soltar);
    return () => {
      window.removeEventListener("dragover", arrastrar);
      window.removeEventListener("dragleave", salir);
      window.removeEventListener("drop", soltar);
    };
  }, [onSubir]);

  return (
    <section className="flex min-h-[calc(100dvh-16rem)] flex-col items-center rounded-md border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <label
        className={cn(
          "relative flex w-full flex-1 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 transition-colors focus-within:border-[#0061bd]",
          arrastrando
            ? "border-[#0061bd] bg-[#004a99]/10 dark:border-blue-300 dark:bg-blue-300/10"
            : "border-slate-300 bg-slate-50 hover:border-[#0061bd]/50 dark:border-slate-700 dark:bg-slate-800/50",
        )}
      >
        <input
          type="file"
          accept={EXTENSIONES_ACEPTADAS.join(",")}
          onChange={(e) => {
            const nuevo = e.target.files?.[0];
            if (nuevo) onSubir(nuevo);
            e.target.value = "";
          }}
          className="sr-only"
        />
        <span className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-[#004a99] dark:border-slate-700 dark:bg-slate-800 dark:text-blue-200">
          <Database size={34} />
          <span className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-emerald-600 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-400">
            <FileSpreadsheet size={16} />
          </span>
        </span>

        <span role="heading" aria-level={2} className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
          Gestión de bases de clientes
        </span>
        <span className="mt-2 max-w-xl text-sm font-medium text-slate-500 dark:text-slate-400">
          Actualmente no hay bases de datos cargadas para este periodo. Sube o importa un archivo Excel con los leads y contactos para procesar las asignaciones del equipo.
        </span>
        <span className="mt-6 flex items-center gap-2 text-base font-bold text-[#004a99] dark:text-blue-200">
          <CloudUpload size={18} />
          {arrastrando ? "Suelta el archivo aquí" : "Arrastra y suelta tu archivo aquí o haz clic para examinar"}
        </span>
        <span className="mt-1.5 text-[11px] font-semibold text-slate-400">
          Formatos compatibles: .xlsx o .csv (máx. 25 MB) · Columnas: DNI, NOMBRE, NUMERO, FIBRA, FECHA, OPERADOR
        </span>
      </label>

      {error && (
        <p role="alert" className="mt-4 flex max-w-lg items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-left text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}
    </section>
  );
}
