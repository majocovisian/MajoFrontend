"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CalendarPlus, Loader2 } from "lucide-react";
import { es } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { mensajeError } from "@/features/bases/services/basesService";
import { haceUnMes } from "../constants/ventas.constants";
import { ventasService } from "../services/ventasService";
import { moverDia } from "./FechaReporte";

type VentasDesdeModalProps = {
  idAsesor: number;
  onClose: () => void;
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

export function VentasDesdeModal({ idAsesor, onClose }: VentasDesdeModalProps) {
  const [ultimo] = useState(() => isoADate(moverDia(haceUnMes(), -1)));
  const [desde, setDesde] = useState<Date | undefined>(undefined);
  const [guardado, setGuardado] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    ventasService
      .ventasDesde(idAsesor)
      .then((fecha) => {
        if (!vigente) return;
        setGuardado(fecha);
        setDesde(fecha ? isoADate(fecha) : undefined);
      })
      .catch((e) => vigente && setError(mensajeError(e, "No se pudo cargar el permiso.")))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [idAsesor]);

  const guardar = async (fecha: string | null) => {
    setGuardando(true);
    setError(null);
    try {
      await ventasService.guardarVentasDesde(idAsesor, fecha);
      onClose();
    } catch (e) {
      setError(mensajeError(e, "No se pudo guardar el permiso."));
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
              Habilitar fechas
            </DialogTitle>
            <DialogDescription className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Elige desde qué día el asesor podrá ver sus ventas.
            </DialogDescription>
          </div>
        </div>

        {cargando ? (
          <div className="flex justify-center py-16">
            <Loader2 size={18} className="animate-spin text-[#0061bd]" aria-label="Cargando" />
          </div>
        ) : (
          <Calendar
            mode="single"
            locale={es}
            captionLayout="dropdown"
            selected={desde}
            onSelect={setDesde}
            defaultMonth={desde ?? ultimo}
            startMonth={new Date(ultimo.getFullYear() - 5, 0)}
            endMonth={ultimo}
            disabled={{ after: ultimo }}
            className="mx-auto"
          />
        )}

        <p className="text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
          {desde ? `Podrá ver desde el ${desde.toLocaleDateString("es-ES")}` : "Solo ve el último mes"}
        </p>

        {error && (
          <p role="alert" className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-300">
            <AlertCircle size={14} />
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          {guardado && (
            <button
              type="button"
              onClick={() => void guardar(null)}
              disabled={guardando}
              className="mr-auto flex h-10 items-center rounded-full border accion-rojo px-4 text-[11px] font-black uppercase shadow-sm"
            >
              Quitar permiso
            </button>
          )}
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
            onClick={() => desde && void guardar(dateAIso(desde))}
            disabled={guardando || cargando || !desde}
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
