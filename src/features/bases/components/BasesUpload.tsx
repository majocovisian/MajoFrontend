"use client";

import { useState, type DragEvent } from "react";
import { CloudUpload, Database, FileSpreadsheet, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

const FORMATOS_ACEPTADOS = ".xlsx,.xls,.csv";

export function BasesUpload() {
  const [arrastrando, setArrastrando] = useState(false);
  const [archivo, setArchivo] = useState<File | null>(null);

  const soltarArchivo = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setArrastrando(false);
    setArchivo(e.dataTransfer.files[0] ?? null);
  };

  return (
    <section className="flex flex-col items-center rounded-md border border-slate-200 bg-white px-6 py-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-[#004a99] dark:border-slate-700 dark:bg-slate-800 dark:text-blue-200">
        <Database size={34} />
        <span className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-emerald-600 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-400">
          <FileSpreadsheet size={16} />
        </span>
      </div>

      <h2 className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
        Gestión de bases de clientes
      </h2>
      <p className="mt-2 max-w-xl text-sm font-medium text-slate-500 dark:text-slate-400">
        Actualmente no hay bases de datos cargadas para este periodo. Sube o importa un archivo Excel con los leads y contactos para procesar las asignaciones del equipo.
      </p>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setArrastrando(true);
        }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={soltarArchivo}
        className={cn(
          "mt-6 flex w-full max-w-lg cursor-pointer flex-col items-center gap-1.5 rounded-2xl border-2 border-dashed px-6 py-6 transition-colors",
          arrastrando
            ? "border-[#0061bd] bg-[#004a99]/5 dark:border-blue-300 dark:bg-blue-300/10"
            : "border-slate-200 bg-slate-50 hover:border-[#0061bd]/50 dark:border-slate-700 dark:bg-slate-800/50",
        )}
      >
        <input
          type="file"
          accept={FORMATOS_ACEPTADOS}
          onChange={(e) => setArchivo(e.target.files?.[0] ?? null)}
          className="sr-only"
        />
        <span className="flex items-center gap-2 text-sm font-bold text-[#004a99] dark:text-blue-200">
          <CloudUpload size={18} />
          {archivo ? archivo.name : "Arrastra y suelta tu archivo aquí o haz clic para examinar"}
        </span>
        <span className="text-[11px] font-semibold text-slate-400">
          Formatos compatibles: .xlsx, .xls o .csv (máx. 25 MB)
        </span>
      </label>

      <button
        type="button"
        disabled={!archivo}
        className="mt-6 flex h-10 items-center gap-2 rounded-full bg-[#004a99] px-5 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[#004a99]"
      >
        <Upload size={14} />
        Subir archivo Excel
      </button>
    </section>
  );
}
