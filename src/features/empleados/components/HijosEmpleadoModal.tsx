"use client";
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Baby,
  CalendarDays,
  CreditCard,
  ExternalLink,
  FileText,
} from "lucide-react";

// ✅ URL base del backend (donde se sirven los /uploads)
const BACKEND_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.majocovisian.es"
).replace(/\/api$/, "");

// ✅ Convierte rutas relativas (/uploads/...) en absolutas (https://api.majocovisian.es/uploads/...)
const abs = (u?: string | null): string | null =>
  !u ? null : /^https?:\/\//.test(u) ? u : `${BACKEND_URL}${u}`;

interface HijoDto {
  id: number;
  nombres: string;
  apellidos: string;
  fechaNacimiento: string | null;
  urlDocumento: string | null;
  tipoDocumento: string | null;
  numeroDocumento: string | null;
}

interface HijosEmpleadoModalProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  hijos: HijoDto[];
  empleadoNombre?: string;
}

function calcularEdad(iso?: string | null): number | null {
  if (!iso) return null;
  const f = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(f.getTime())) return null;
  const hoy = new Date();
  let edad = hoy.getFullYear() - f.getFullYear();
  const m = hoy.getMonth() - f.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < f.getDate())) edad -= 1;
  return edad;
}

function formatearFecha(iso?: string | null): string {
  if (!iso) return "—";
  const f = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(f.getTime())) return "—";
  return f.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function HijosEmpleadoModal({
  open,
  onOpenChange,
  hijos,
  empleadoNombre,
}: HijosEmpleadoModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-900 dark:text-white rounded-xl shadow-2xl p-6">
        <DialogHeader className="border-b border-slate-200 dark:border-[#243049] pb-4">
          <DialogTitle className="text-xl font-black text-sky-600 dark:text-[#00e5ff] flex items-center gap-2">
            <Baby size={24} /> Hijos / Dependientes
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
            {empleadoNombre
              ? `Dependientes registrados de ${empleadoNombre}.`
              : "Dependientes registrados del empleado."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-4 max-h-[60vh] overflow-y-auto pr-1">
          {hijos.map((h, i) => {
            const edad = calcularEdad(h.fechaNacimiento);
            const esPdf = String(h.urlDocumento ?? "")
              .toLowerCase()
              .endsWith(".pdf");
            return (
              <div
                key={h.id ?? i}
                className="rounded-2xl border border-slate-200 dark:border-[#243049] bg-slate-50 dark:bg-[#0b0f19] p-4"
              >
                <div className="flex items-start gap-4">
                  {/* ✅ Foto del hijo con URL absoluta al backend */}
                  {h.urlDocumento && !esPdf ? (
                    <img
                      src={abs(h.urlDocumento)!}
                      alt={h.nombres}
                      className="h-16 w-16 rounded-2xl object-cover border border-slate-200 dark:border-[#243049]"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0056b3]/10 text-[#0056b3] dark:bg-[#3b82f6]/15 dark:text-blue-300">
                      {h.urlDocumento && esPdf ? (
                        <FileText size={26} />
                      ) : (
                        <Baby size={26} />
                      )}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-black text-slate-900 dark:text-white">
                        {h.nombres} {h.apellidos}
                      </p>
                      {edad !== null && (
                        <span className="rounded-full bg-[#0056b3]/10 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#0056b3] dark:bg-[#3b82f6]/15 dark:text-blue-300">
                          {edad} {edad === 1 ? "año" : "años"}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <CalendarDays size={14} className="text-slate-400" />
                        {formatearFecha(h.fechaNacimiento)}
                      </p>
                      {(h.tipoDocumento || h.numeroDocumento) && (
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                          <CreditCard size={14} className="text-slate-400" />
                          {h.tipoDocumento ?? "Doc."} · {h.numeroDocumento ?? "—"}
                        </p>
                      )}
                    </div>

                    {/* ✅ Link al PDF con URL absoluta al backend */}
                    {h.urlDocumento && esPdf && (
                      <a
                        href={abs(h.urlDocumento)!}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#0056b3] hover:underline dark:text-blue-300"
                      >
                        <ExternalLink size={14} /> Ver documento PDF
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}