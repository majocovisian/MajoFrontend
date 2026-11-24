"use client";

import { useId, useMemo, useState } from "react";
import { AlertCircle, Check, Info, Loader2, Minus, Plus, RefreshCw, Trash2, UserPlus, Users } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useAsesoresBase } from "../hooks/useAsesoresBase";
import { mensajeError } from "../services/basesService";
import {
  MINIMO_PARA_DISTRIBUIR,
  ajustarCantidad,
  repartirEquitativo,
  totalAsignado,
  type FilaAsignacion,
} from "../lib/repartoAsignacion";
import type { AsesorBase } from "../types/bases.types";
import { AsesorSelect } from "./AsesorSelect";

type BasesAsignarModalProps = {
  disponibles: number;
  onConfirmar: (reparto: { asesor: AsesorBase; cantidad: number }[]) => Promise<void>;
  onClose: () => void;
};

const formato = new Intl.NumberFormat("es-ES");

export function BasesAsignarModal({ disponibles, onConfirmar, onClose }: BasesAsignarModalProps) {
  const prefijo = useId();
  const [filas, setFilas] = useState<FilaAsignacion[]>([]);
  const [contador, setContador] = useState(0);
  const [distribuido, setDistribuido] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);
  const { asesores, cargando, error } = useAsesoresBase(true);

  const asignados = totalAsignado(filas);
  const porAsignar = disponibles - asignados;
  const conAsesor = filas.filter((fila) => fila.asesor).length;
  const reparto = filas.flatMap((fila) => (fila.asesor && fila.cantidad > 0 ? [{ asesor: fila.asesor, cantidad: fila.cantidad }] : []));

  const elegidos = useMemo(() => new Set(filas.map((fila) => fila.asesor?.id).filter(Boolean)), [filas]);

  const agregarFila = () => {
    setFilas((previas) => [...previas, { key: `${prefijo}-${contador}`, asesor: null, cantidad: 0 }]);
    setContador((n) => n + 1);
  };

  const elegirAsesor = (key: string, asesor: AsesorBase) => {
    setFilas((previas) => {
      const nuevas = previas.map((fila) => (fila.key === key ? { ...fila, asesor } : fila));
      return distribuido ? repartirEquitativo(nuevas, disponibles) : nuevas;
    });
  };

  const quitarFila = (key: string) => {
    setFilas((previas) => {
      const nuevas = previas.filter((fila) => fila.key !== key);
      return distribuido && nuevas.some((fila) => fila.asesor) ? repartirEquitativo(nuevas, disponibles) : nuevas;
    });
  };

  const cambiarCantidad = (key: string, cantidad: number) =>
    setFilas((previas) => ajustarCantidad(previas, key, cantidad, disponibles));

  const distribuir = () => {
    setFilas((previas) => repartirEquitativo(previas, disponibles));
    setDistribuido(true);
  };

  const confirmar = async () => {
    setGuardando(true);
    setErrorGuardar(null);
    try {
      await onConfirmar(reparto);
      onClose();
    } catch (e) {
      setErrorGuardar(mensajeError(e, "No se pudieron guardar los registros. Inténtalo de nuevo."));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !guardando && onClose()}>
      <DialogContent className="flex max-h-[92vh] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-4xl dark:bg-slate-900">
        <header className="flex items-center gap-3 border-b border-slate-200 px-6 py-4 pr-12 dark:border-slate-800">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#004a99]/10 text-[#004a99] dark:bg-blue-300/10 dark:text-blue-200">
            <UserPlus size={20} />
          </div>
          <div className="min-w-0">
            <DialogTitle className="text-base font-black text-slate-900 dark:text-white">Asignación de Registros a Asesores</DialogTitle>
            <DialogDescription className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Distribuye los registros cargados de la base entre los asesores disponibles
            </DialogDescription>
          </div>
        </header>

        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50/60 px-6 py-3 dark:border-slate-800 dark:bg-slate-950/30">
          <Contador etiqueta="Disponibles" valor={formato.format(disponibles)} />
          <Contador
            etiqueta="Asignados"
            valor={`${formato.format(asignados)} / ${formato.format(disponibles)}`}
            className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
          />
          <Contador
            etiqueta="Por Asignar"
            valor={formato.format(porAsignar)}
            className="border-blue-200 bg-blue-50 text-[#004a99] dark:border-blue-400/30 dark:bg-blue-400/10 dark:text-blue-200"
          />
          <button
            type="button"
            onClick={distribuir}
            disabled={conAsesor < MINIMO_PARA_DISTRIBUIR || disponibles === 0}
            title={conAsesor < MINIMO_PARA_DISTRIBUIR ? "Selecciona al menos 2 asesores" : undefined}
            className="ml-auto flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-[#004a99] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-blue-200 dark:hover:bg-slate-700"
          >
            <RefreshCw size={13} />
            Distribuir Equitativamente
          </button>
        </div>

        <div className="min-h-80 flex-1 overflow-y-auto px-6 py-5">
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="hidden grid-cols-[minmax(0,1fr)_160px_200px_64px] gap-3 bg-slate-50 px-4 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-500 sm:grid dark:bg-slate-800/50 dark:text-slate-400">
              <span>Asesor / Agente</span>
              <span className="text-center">Cantidad</span>
              <span className="text-center">% Proporción</span>
              <span className="text-center">Acción</span>
            </div>

            {error && <p className="px-4 py-3 text-xs font-semibold text-rose-600 dark:text-rose-300">{error}</p>}

            {filas.length === 0 ? (
              <div className="flex flex-col items-center px-4 py-10 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
                  <Users size={18} />
                </span>
                <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">No hay asesores asignados o seleccionados</p>
                <p className="mt-1 text-[11px] text-slate-400">Añade asesores para repartir la base</p>
                <button
                  type="button"
                  onClick={agregarFila}
                  disabled={disponibles === 0}
                  className="mt-4 flex h-9 items-center gap-1.5 rounded-lg bg-[#004a99] px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#0061bd] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={14} />
                  Añadir
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {filas.map((fila) => (
                  <FilaAsesor
                    key={fila.key}
                    fila={fila}
                    disponibles={disponibles}
                    opciones={asesores.filter((a) => a.id === fila.asesor?.id || !elegidos.has(a.id))}
                    cargando={cargando}
                    onElegir={(asesor) => elegirAsesor(fila.key, asesor)}
                    onCantidad={(cantidad) => cambiarCantidad(fila.key, cantidad)}
                    onQuitar={() => quitarFila(fila.key)}
                  />
                ))}
                <div className="px-4 py-3">
                  <button
                    type="button"
                    onClick={agregarFila}
                    disabled={filas.length >= asesores.length && !cargando}
                    className="flex h-9 items-center gap-1.5 rounded-lg border border-dashed border-[#004a99]/50 px-3 text-xs font-bold text-[#004a99] transition-colors hover:bg-[#004a99]/5 disabled:cursor-not-allowed disabled:opacity-50 dark:border-blue-300/40 dark:text-blue-200"
                  >
                    <Plus size={14} />
                    Añadir otro asesor
                  </button>
                </div>
              </div>
            )}
          </div>

          <p className="mt-4 flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs text-slate-600 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-slate-300">
            <Info size={14} className="mt-0.5 shrink-0 text-[#0061bd] dark:text-blue-300" />
            <span>
              {asignados > 0 ? (
                <>
                  Se asignarán <b>{formato.format(asignados)}</b> de <b>{formato.format(disponibles)} registros</b> a la bandeja de llamadas
                  y gestión de cada asesor seleccionado.
                  {porAsignar > 0 && <> Quedarán <b>{formato.format(porAsignar)}</b> sin asignar.</>}
                </>
              ) : (
                <>
                  Los <b>{formato.format(disponibles)} registros activos</b> se asignarán de manera inmediata a la bandeja de llamadas y
                  gestión de cada asesor seleccionado.
                </>
              )}
            </span>
          </p>

          {errorGuardar && (
            <p role="alert" className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              {errorGuardar}
            </p>
          )}
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
          <button
            type="button"
            disabled={guardando}
            onClick={onClose}
            className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmar}
            disabled={reparto.length === 0 || guardando}
            className="flex h-10 items-center gap-2 rounded-xl bg-[#004a99] px-5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#0061bd] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[#004a99]"
          >
            {guardando ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
            {guardando ? "Guardando…" : "Confirmar y Asignar Registros"}
          </button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}

function Contador({ etiqueta, valor, className }: { etiqueta: string; valor: string; className?: string }) {
  return (
    <span
      className={cn(
        "flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
        className,
      )}
    >
      {etiqueta}:
      <b className="rounded bg-white/80 px-1.5 py-0.5 font-black tabular-nums text-slate-900 dark:bg-slate-900/60 dark:text-white">
        {valor}
      </b>
    </span>
  );
}

type FilaAsesorProps = {
  fila: FilaAsignacion;
  disponibles: number;
  opciones: AsesorBase[];
  cargando: boolean;
  onElegir: (asesor: AsesorBase) => void;
  onCantidad: (cantidad: number) => void;
  onQuitar: () => void;
};

function FilaAsesor({ fila, disponibles, opciones, cargando, onElegir, onCantidad, onQuitar }: FilaAsesorProps) {
  const porcentaje = disponibles > 0 ? Math.round((fila.cantidad / disponibles) * 100) : 0;
  const bloqueada = !fila.asesor;
  const botonPaso =
    "flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_160px_200px_64px]">
      <div className="col-span-2 sm:col-span-1">
        {cargando && opciones.length === 0 ? (
          <div className="h-11 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        ) : (
          <AsesorSelect value={fila.asesor} opciones={opciones} onChange={onElegir} />
        )}
      </div>

      <div className="flex items-center justify-center gap-1.5">
        <button
          type="button"
          aria-label="Restar uno"
          disabled={bloqueada || fila.cantidad === 0}
          onClick={() => onCantidad(fila.cantidad - 1)}
          className={botonPaso}
        >
          <Minus size={13} />
        </button>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={String(fila.cantidad)}
          disabled={bloqueada}
          aria-label={`Cantidad para ${fila.asesor?.nombre ?? "asesor"}`}
          onChange={(e) => onCantidad(Number(e.target.value.replace(/\D/g, "")) || 0)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") {
              e.preventDefault();
              onCantidad(fila.cantidad + 1);
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              onCantidad(fila.cantidad - 1);
            }
          }}
          onFocus={(e) => e.target.select()}
          className="h-8 w-14 rounded-lg border border-[#004a99]/60 bg-white text-center text-xs font-black tabular-nums text-slate-900 [appearance:textfield] focus:outline-none focus:ring-2 focus:ring-[#0061bd] disabled:border-slate-200 disabled:text-slate-400 dark:border-blue-300/50 dark:bg-slate-900 dark:text-white [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <button
          type="button"
          aria-label="Sumar uno"
          disabled={bloqueada || fila.cantidad >= disponibles}
          onClick={() => onCantidad(fila.cantidad + 1)}
          className={botonPaso}
        >
          <Plus size={13} />
        </button>
      </div>

      <div className="hidden items-center gap-2 sm:flex">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div className="h-full rounded-full bg-[#004a99] transition-[width] dark:bg-blue-300" style={{ width: `${porcentaje}%` }} />
        </div>
        <span className="w-9 text-right text-xs font-bold tabular-nums text-slate-600 dark:text-slate-300">{porcentaje}%</span>
      </div>

      <div className="flex justify-end sm:justify-center">
        <button
          type="button"
          onClick={onQuitar}
          aria-label="Quitar asesor"
          title="Quitar"
          className={cn("flex h-8 w-8 items-center justify-center rounded-lg text-rose-500 transition-colors hover:bg-rose-50 dark:hover:bg-rose-500/10")}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
