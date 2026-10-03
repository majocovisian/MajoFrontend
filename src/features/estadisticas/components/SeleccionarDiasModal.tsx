"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export interface DiaSeleccionable {
  dia: number;
  estado: string;
  registroId: string | null;
  esLaborable?: boolean;
  esFuturo?: boolean;
  feriado?: { nombre: string } | null;
  /** Solo se pueden editar los días del horario actual del empleado. */
  editableMasivo?: boolean;
  motivoBloqueoMasivo?: string | null;
}

interface Props {
  abierto: boolean;
  onCerrar: () => void;
  anio: number;
  mes: number;
  dias: DiaSeleccionable[];
  /** El supervisor solo puede cambiar la hora de entrada. */
  puedeEditarSalida: boolean;
  onAplicar: (dias: number[], entrada: string, salida: string) => void;
}

const CABECERA = ["D", "L", "M", "M", "J", "V", "S"];
const NOMBRE_DIA = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export function SeleccionarDiasModal({
  abierto,
  onCerrar,
  anio,
  mes,
  dias,
  puedeEditarSalida,
  onAplicar,
}: Props) {
  const [seleccion, setSeleccion] = useState<Set<number>>(new Set());
  const [entrada, setEntrada] = useState("");
  const [salida, setSalida] = useState("");
  const ultimoClic = useRef<number | null>(null);

  useEffect(() => {
    if (!abierto) return;
    setSeleccion(new Set());
    setEntrada("");
    setSalida("");
    ultimoClic.current = null;
  }, [abierto]);

  const diasEnMes = new Date(anio, mes, 0).getDate();
  const primerDiaSemana = new Date(anio, mes - 1, 1).getDay();
  const porDia = useMemo(() => new Map(dias.map((d) => [d.dia, d])), [dias]);

  const seleccionable = (n: number) => {
    const d = porDia.get(n);
    if (!d || d.esFuturo) return false;
    // Regla: solo días del horario actual del empleado (y laborables en él).
    return d.editableMasivo !== false;
  };

  const alternar = (n: number, rango: boolean) => {
    if (!seleccionable(n)) return;
    setSeleccion((prev) => {
      const next = new Set(prev);
      const anterior = ultimoClic.current;
      if (rango && anterior !== null) {
        const [a, b] = anterior < n ? [anterior, n] : [n, anterior];
        const marcar = !prev.has(n);
        for (let i = a; i <= b; i++) {
          if (!seleccionable(i)) continue;
          if (marcar) next.add(i);
          else next.delete(i);
        }
      } else if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });
    ultimoClic.current = n;
  };

  const diaSemanaDe = (n: number) => new Date(anio, mes - 1, n).getDay();

  const seleccionarDiasSemana = (semana: number[]) => {
    setSeleccion(() => {
      const next = new Set<number>();
      for (let n = 1; n <= diasEnMes; n++)
        if (seleccionable(n) && semana.includes(diaSemanaDe(n))) next.add(n);
      return next;
    });
  };

  const alternarColumna = (col: number) => {
    const delaColumna: number[] = [];
    for (let n = 1; n <= diasEnMes; n++)
      if (seleccionable(n) && diaSemanaDe(n) === col) delaColumna.push(n);
    if (!delaColumna.length) return;
    setSeleccion((prev) => {
      const next = new Set(prev);
      const todos = delaColumna.every((n) => prev.has(n));
      delaColumna.forEach((n) => (todos ? next.delete(n) : next.add(n)));
      return next;
    });
  };

  const elegidos = [...seleccion].sort((a, b) => a - b);
  const conMarcacion = elegidos.filter((n) => porDia.get(n)?.registroId).length;
  const sinMarcacion = elegidos.length - conMarcacion;
  const salidaEfectiva = puedeEditarSalida ? salida : "";

  let error: string | null = null;
  if (elegidos.length > 0) {
    if (!entrada && !salidaEfectiva)
      error = "Escribe la hora de entrada y/o la de salida.";
    else if (entrada && salidaEfectiva && salidaEfectiva <= entrada)
      error = "La hora de salida debe ser posterior a la de entrada.";
    else if (sinMarcacion > 0 && !entrada)
      error = `${sinMarcacion} día(s) no tienen marcación: necesitan hora de entrada.`;
  }
  const puedeAplicar = elegidos.length > 0 && !error && (!!entrada || !!salidaEfectiva);

  const aplicar = () => {
    if (!puedeAplicar) return;
    onAplicar(elegidos, entrada, salidaEfectiva);
  };

  const mesNombre = new Date(anio, mes - 1, 1).toLocaleDateString("es-PE", {
    month: "long",
  });

  const celdas = Array.from({ length: 42 }, (_, i) => i - primerDiaSemana + 1);

  const claseDia = (n: number) => {
    const d = porDia.get(n);
    const sel = seleccion.has(n);
    const ok = seleccionable(n);
    if (sel)
      return "bg-[#004a99] text-white border-[#004a99] shadow-md dark:bg-blue-600 dark:border-blue-500";
    if (!ok)
      return "cursor-not-allowed border-transparent bg-slate-100 text-slate-300 dark:bg-slate-800/50 dark:text-slate-600";
    if (d?.registroId)
      return "border-emerald-300 bg-emerald-50 text-slate-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-900/20 dark:text-slate-100";
    return "border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800";
  };

  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="sm:max-w-130 rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900 max-h-[92vh] overflow-y-auto">
        <DialogHeader className="border-b border-slate-100 pb-4 dark:border-slate-700">
          <DialogTitle className="text-xl flex items-center gap-2">
            <CalendarDays size={20} className="text-[#004a99] dark:text-blue-400" />
            Aplicar horario a días
          </DialogTitle>
          <DialogDescription>
            Marca los días de {mesNombre} {anio} que quieres cambiar y escribe la
            hora de entrada y/o de salida.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => seleccionarDiasSemana([1, 2, 3, 4, 5])}
              className="rounded-md border border-slate-300 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Lunes a viernes
            </button>
            <button
              type="button"
              onClick={() => seleccionarDiasSemana([0, 1, 2, 3, 4, 5, 6])}
              className="rounded-md border border-slate-300 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Todos los habilitados
            </button>
            <button
              type="button"
              onClick={() => setSeleccion(new Set())}
              className="rounded-md border border-slate-300 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Limpiar
            </button>
          </div>

          <div>
            <div className="grid grid-cols-7 gap-1.5 pb-1">
              {CABECERA.map((c, i) => (
                <button
                  key={i}
                  type="button"
                  title={`Seleccionar todos los ${NOMBRE_DIA[i].toLowerCase()}`}
                  onClick={() => alternarColumna(i)}
                  className="rounded py-1 text-center text-[11px] font-black uppercase tracking-wide text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {celdas.map((n, i) => {
                const valido = n > 0 && n <= diasEnMes;
                if (!valido) return <div key={i} className="h-10" />;
                const d = porDia.get(n);
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={!seleccionable(n)}
                    onClick={(e) => alternar(n, e.shiftKey)}
                    title={
                      d?.editableMasivo === false
                        ? (d.motivoBloqueoMasivo ??
                          (d.esFuturo ? "Día futuro" : "No editable"))
                        : d?.registroId
                          ? "Tiene marcación (se reemplazará la hora)"
                          : "Sin marcación"
                    }
                    className={`relative h-10 rounded-lg border text-sm font-black transition-all ${claseDia(n)}`}
                  >
                    {n}
                    {d?.registroId && !seleccion.has(n) && (
                      <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    )}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              Solo se pueden editar los días laborables del horario que el
              empleado tiene ahora; los días grises están bloqueados (pasa el
              cursor para ver el motivo). Clic para marcar · Shift+clic para un
              tramo · Clic en la letra de la semana para toda la columna. El punto
              verde indica que el día ya tiene marcación.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[10px] font-black uppercase tracking-widest text-red-500">
                Hora de entrada
              </label>
              <input
                type="time"
                value={entrada}
                onChange={(e) => setEntrada(e.target.value)}
                className="w-full rounded-lg border border-red-300 bg-red-50 px-2 py-1.5 text-sm font-bold text-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300"
                style={{ colorScheme: "light" }}
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-black uppercase tracking-widest text-blue-500">
                Hora de salida
              </label>
              <input
                type="time"
                value={puedeEditarSalida ? salida : ""}
                disabled={!puedeEditarSalida}
                onChange={(e) => setSalida(e.target.value)}
                className="w-full rounded-lg border border-blue-300 bg-blue-50 px-2 py-1.5 text-sm font-bold text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300"
                style={{ colorScheme: "light" }}
              />
              {!puedeEditarSalida && (
                <p className="mt-1 text-[10px] text-slate-500">
                  Solo el administrador puede cambiar la salida.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-700 dark:bg-slate-800/50">
            <p className="font-bold text-slate-700 dark:text-slate-200">
              {elegidos.length === 0
                ? "No has marcado ningún día."
                : `${elegidos.length} día(s) marcado(s): ${elegidos.join(", ")}`}
            </p>
            {conMarcacion > 0 && (
              <p className="mt-1 text-amber-700 dark:text-amber-400">
                {conMarcacion} ya tiene(n) marcación: se reemplazará la hora que
                cambies.
              </p>
            )}
            {sinMarcacion > 0 && elegidos.length > 0 && (
              <p className="mt-1 text-slate-600 dark:text-slate-300">
                {sinMarcacion} no tiene(n) marcación: se creará un registro nuevo.
              </p>
            )}
            {error && <p className="mt-1 font-bold text-red-600">⚠️ {error}</p>}
          </div>
        </div>

        <DialogFooter className="gap-2 border-t border-slate-100 pt-2 dark:border-slate-700">
          <Button variant="outline" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button
            onClick={aplicar}
            disabled={!puedeAplicar}
            className="bg-[#004a99] font-bold text-white hover:bg-[#0061bd]"
          >
            Aplicar a {elegidos.length} día(s)
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
