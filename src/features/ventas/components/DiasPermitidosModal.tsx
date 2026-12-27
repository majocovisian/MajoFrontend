"use client";

import { useState } from "react";
import { AlertCircle, CalendarPlus, Loader2 } from "lucide-react";
import { es } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { mensajeError } from "@/features/bases/services/basesService";
import { ventasService } from "../services/ventasService";
import { diasDeLaSemana, hoyLima, moverDia } from "./FechaReporte";

type DiasPermitidosModalProps = {
  idAsesor: number;
  dias: string[];
  onClose: () => void;
  onGuardado: (dias: string[]) => void;
};

function isoADate(iso: string) {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return new Date(anio, mes - 1, dia);
}

function dateAIso(fecha: Date) {
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

export function DiasPermitidosModal({ idAsesor, dias, onClose, onGuardado }: DiasPermitidosModalProps) {
  const [ultimo] = useState(() => isoADate(moverDia(diasDeLaSemana(hoyLima())[0] ?? hoyLima(), -1)));
  const [seleccion, setSeleccion] = useState(() => dias.filter((d) => isoADate(d) <= ultimo).map(isoADate));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const guardar = async () => {
    setGuardando(true);
    setError(null);
    try {
      onGuardado(await ventasService.guardarDiasPermitidos(idAsesor, seleccion.map(dateAIso)));
      onClose();
    } catch (e) {
      setError(mensajeError(e, "No se pudieron guardar los días."));
      setGuardando(false);
    }
  };

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && !guardando && onClose()}>
      <DialogContent className="gap-4 rounded-3xl sm:max-w-sm dark:bg-slate-900">
        <div className="flex items-center gap-3 pr-6">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm">
            <CalendarPlus size={20} />
          </span>
          <div className="min-w-0">
            <DialogTitle className="text-base font-black uppercase tracking-tight text-[#004a99] dark:text-[#5c9dff]">
              Habilitar días
            </DialogTitle>
            <DialogDescription className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Elige los días anteriores que el asesor podrá ver.
            </DialogDescription>
          </div>
        </div>

        <Calendar
          mode="multiple"
          locale={es}
          selected={seleccion}
          onSelect={(fechas) => setSeleccion(fechas ?? [])}
          defaultMonth={ultimo}
          endMonth={ultimo}
          disabled={{ after: ultimo }}
          className="mx-auto"
        />

        <p className="text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
          {seleccion.length === 0
            ? "Sin días habilitados"
            : `${seleccion.length} día${seleccion.length === 1 ? "" : "s"} habilitado${seleccion.length === 1 ? "" : "s"}`}
        </p>

        {error && (
          <p role="alert" className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-300">
            <AlertCircle size={14} />
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={guardando}
            className="flex h-10 items-center rounded-full border border-slate-200 bg-white px-4 text-[11px] font-black uppercase text-slate-600 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => void guardar()}
            disabled={guardando}
            className="flex h-10 items-center gap-2 rounded-full bg-[#004a99] px-5 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {guardando && <Loader2 size={14} className="animate-spin" />}
            Guardar
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
