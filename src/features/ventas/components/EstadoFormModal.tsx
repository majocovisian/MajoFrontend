"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Check, Loader2, Palette } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { textoSobre } from "@/features/bases/lib/coloresEstado";
import { mensajeError } from "@/features/bases/services/basesService";
import { cn } from "@/lib/utils";
import { ventasService, type EstadoCatalogo } from "../services/ventasService";

type EstadoFormModalProps = {
  estado: EstadoCatalogo | null;
  onClose: () => void;
  onGuardado: () => void;
};

const PALETA = [
  "#22C55E", "#EF4444", "#38BDF8", "#A78BFA", "#F59E0B", "#F472B6", "#FDE047", "#14B8A6",
  "#6366F1", "#F97316", "#84CC16", "#0EA5E9", "#E11D48", "#64748B", "#8B5CF6", "#10B981",
];

const PATRON_COLOR = /^#[0-9A-Fa-f]{6}$/;

export function EstadoFormModal({ estado, onClose, onGuardado }: EstadoFormModalProps) {
  const [nombre, setNombre] = useState(estado?.nombre ?? "");
  const [color, setColor] = useState(estado?.color ?? PALETA[0]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nombreLimpio = nombre.replace(/\s+/g, " ").trim().toUpperCase();
  const colorValido = PATRON_COLOR.test(color);
  const colorVista = colorValido ? color : "#CBD5E1";
  const puedeGuardar = nombreLimpio.length > 0 && colorValido && !guardando;

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    if (!puedeGuardar) return;
    setGuardando(true);
    setError(null);
    try {
      if (estado) await ventasService.actualizarEstado(estado.id, { nombre: nombreLimpio, color });
      else await ventasService.crearEstado({ nombre: nombreLimpio, color });
      onGuardado();
      onClose();
    } catch (err) {
      setError(mensajeError(err, "No se pudo guardar el estado."));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !guardando && onClose()}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-lg dark:bg-slate-900">
        <header className="flex items-center gap-4 border-b border-slate-200 px-6 py-5 pr-12 dark:border-slate-800">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm">
            <Palette size={20} />
          </div>
          <div className="min-w-0">
            <DialogTitle className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">
              {estado ? "Editar estado" : "Nuevo estado"}
            </DialogTitle>
            <DialogDescription className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              El nombre y el color se aplican en las tablas, filtros y Excel exportado
            </DialogDescription>
          </div>
        </header>

        <form onSubmit={guardar} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Nombre</span>
              <input
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                maxLength={60}
                autoFocus
                placeholder="Ej. VOLVER A LLAMAR"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold uppercase text-slate-900 shadow-sm placeholder:font-medium placeholder:normal-case placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>

            <div>
              <span className="mb-1.5 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Color</span>
              <div className="grid grid-cols-8 gap-2">
                {PALETA.map((opcion) => (
                  <button
                    key={opcion}
                    type="button"
                    onClick={() => setColor(opcion)}
                    aria-label={`Color ${opcion}`}
                    aria-pressed={color.toUpperCase() === opcion}
                    className={cn(
                      "flex h-8 items-center justify-center rounded-lg ring-1 ring-black/10 transition-transform hover:scale-105",
                      color.toUpperCase() === opcion && "ring-2 ring-[#004a99] ring-offset-2 dark:ring-blue-300 dark:ring-offset-slate-900",
                    )}
                    style={{ backgroundColor: opcion }}
                  >
                    {color.toUpperCase() === opcion && <Check size={14} style={{ color: textoSobre(opcion) }} />}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="color"
                  value={colorVista}
                  onChange={(e) => setColor(e.target.value.toUpperCase())}
                  aria-label="Elegir color personalizado"
                  className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900"
                />
                <input
                  value={color}
                  onChange={(e) => setColor(e.target.value.trim().toUpperCase())}
                  maxLength={7}
                  aria-label="Código de color"
                  className={cn(
                    "h-10 w-32 rounded-xl border bg-white px-3 font-mono text-xs font-bold uppercase text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:bg-slate-900 dark:text-white",
                    colorValido ? "border-slate-200 dark:border-slate-700" : "border-rose-400",
                  )}
                />
                {!colorValido && <span className="text-[11px] font-semibold text-rose-600">Usa el formato #RRGGBB</span>}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Vista previa</span>
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
                <span
                  className="inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide"
                  style={{ backgroundColor: colorVista, borderColor: colorVista, color: textoSobre(colorVista) }}
                >
                  {nombreLimpio || "NOMBRE DEL ESTADO"}
                </span>
                <div
                  className="rounded-lg px-3 py-2 text-[11px] font-bold uppercase text-slate-700 [--fondo-fila:#ffffff] dark:text-slate-100 dark:[--fondo-fila:#0f172a]"
                  style={{ backgroundColor: `color-mix(in oklab, ${colorVista} 32%, var(--fondo-fila))` }}
                >
                  Así se verá la fila en el listado
                </div>
              </div>
            </div>

            {error && (
              <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                {error}
              </p>
            )}
          </div>

          <footer className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={guardando}
              className="flex h-10 items-center rounded-full border border-slate-200 bg-white px-4 text-[11px] font-black uppercase text-slate-600 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!puedeGuardar}
              className="flex h-10 items-center gap-2 rounded-full bg-[#004a99] px-4 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[#004a99]"
            >
              {guardando ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              {guardando ? "Guardando…" : estado ? "Guardar cambios" : "Crear estado"}
            </button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}
