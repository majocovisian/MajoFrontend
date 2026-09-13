"use client";
import { useEffect, useState } from "react";
import { Horario } from "@/features/tiempos/hooks/useHorarios";
import { DIAS } from "@/features/tiempos/dias";

interface Props {
  abierto: boolean;
  horario: Horario | null;
  onCerrar: () => void;
  onGuardar: (payload: any) => void;
}

interface DiaEstado {
  n: number;
  label: string;
  corto: string;
  es_laborable: boolean;
  hora_entrada: string;
  hora_salida: string;
}

function parseHora(isoOrTime?: string | null): string {
  if (!isoOrTime) return "";
  if (isoOrTime.includes("T")) {
    const match = isoOrTime.match(/T(\d{2}:\d{2})/);
    return match ? match[1] : "";
  }
  return isoOrTime.slice(0, 5);
}

export function HorarioModal({ abierto, horario, onCerrar, onGuardar }: Props) {
  const [nombre, setNombre] = useState("");
  const [diasEstado, setDiasEstado] = useState<DiaEstado[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!abierto) return;
    setError(null);

    if (horario) {
      setNombre(horario.nombre);
      const defaultEnt = parseHora(horario.hora_entrada) || "07:00";
      const defaultSal = parseHora(horario.hora_salida) || "15:00";

      const inicial = DIAS.map((d) => {
        const hd = horario.horario_dias?.find((x) => x.dia_semana === d.n);
        const esLab = hd ? !!hd.es_laborable : d.n <= 5;
        const ent = parseHora(hd?.hora_entrada) || (esLab ? defaultEnt : "");
        const sal = parseHora(hd?.hora_salida) || (esLab ? defaultSal : "");
        return {
          n: d.n,
          label: d.label,
          corto: d.corto,
          es_laborable: esLab,
          hora_entrada: ent,
          hora_salida: sal,
        };
      });
      setDiasEstado(inicial);
    } else {
      setNombre("");
      const inicial = DIAS.map((d) => {
        const esLab = d.n <= 5; // Lunes a Viernes activados por defecto, Sábado y Domingo desactivados
        return {
          n: d.n,
          label: d.label,
          corto: d.corto,
          es_laborable: esLab,
          hora_entrada: esLab ? "07:00" : "",
          hora_salida: esLab ? "15:00" : "",
        };
      });
      setDiasEstado(inicial);
    }
  }, [abierto, horario]);

  if (!abierto) return null;

  const toggleDia = (n: number) => {
    setDiasEstado((prev) =>
      prev.map((d) => {
        if (d.n !== n) return d;
        const nuevoEsLab = !d.es_laborable;
        return {
          ...d,
          es_laborable: nuevoEsLab,
          // Si se activa, asigna valor sugerido si está vacío; si se desactiva, limpia los inputs
          hora_entrada: nuevoEsLab ? d.hora_entrada || "07:00" : "",
          hora_salida: nuevoEsLab ? d.hora_salida || "15:00" : "",
        };
      }),
    );
  };

  const updateHora = (n: number, field: "hora_entrada" | "hora_salida", value: string) => {
    setDiasEstado((prev) =>
      prev.map((d) => (d.n === n ? { ...d, [field]: value } : d)),
    );
  };

  const guardar = () => {
    if (!nombre.trim()) return setError("El nombre del horario es obligatorio");

    const laborables = diasEstado.filter((d) => d.es_laborable);
    if (laborables.length === 0) {
      return setError("Selecciona al menos un día laborable");
    }

    for (const d of laborables) {
      if (!d.hora_entrada || !d.hora_salida) {
        return setError(`Completa la hora de entrada y salida para el día ${d.label}`);
      }
    }

    const primerLab = laborables[0];
    onGuardar({
      nombre: nombre.trim(),
      hora_entrada: primerLab.hora_entrada,
      hora_salida: primerLab.hora_salida,
      dias: diasEstado.map((d) => ({
        dia_semana: d.n,
        es_laborable: d.es_laborable,
        hora_entrada: d.es_laborable ? d.hora_entrada : null,
        hora_salida: d.es_laborable ? d.hora_salida : null,
      })),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="tarjeta-horario max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-400">
              {horario ? "Editar horario" : "Nuevo horario"}
            </p>
            <h3 className="text-xl font-black uppercase text-[#004a99] dark:text-white">
              {horario ? horario.nombre : "Crear turno"}
            </h3>
          </div>
          <button
            onClick={onCerrar}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
              Nombre del Horario
            </label>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Turno 9 - Mañana"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <div className="grid grid-cols-12 gap-2 border-b border-slate-200 pb-2 text-[11px] font-black uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <div className="col-span-3 flex items-center gap-2">
                <span>Día</span>
              </div>
              <div className="col-span-4 text-center">Hora Entrada</div>
              <div className="col-span-5 text-center">Hora Salida</div>
            </div>

            <div className="mt-2 divide-y divide-slate-100 dark:divide-slate-800/60">
              {diasEstado.map((d) => (
                <div
                  key={d.n}
                  className={`grid grid-cols-12 items-center gap-2 py-2.5 transition-colors ${
                    d.es_laborable
                      ? "bg-transparent"
                      : "opacity-60"
                  }`}
                >
                  <div className="col-span-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleDia(d.n)}
                      title={d.es_laborable ? `Desactivar ${d.label}` : `Activar ${d.label}`}
                      className={`h-9 w-9 flex-shrink-0 rounded-full border text-xs font-black transition-all ${
                        d.es_laborable
                          ? "border-[#004a99] bg-[#004a99] text-white shadow-xs dark:border-blue-500 dark:bg-blue-600"
                          : "border-slate-300 bg-slate-100 text-slate-400 hover:border-slate-400 hover:text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500"
                      }`}
                    >
                      {d.corto}
                    </button>
                    <span className={`text-xs font-bold ${d.es_laborable ? "text-slate-800 dark:text-slate-200" : "text-slate-400 dark:text-slate-500"}`}>
                      {d.label}
                    </span>
                  </div>

                  <div className="col-span-4">
                    <input
                      type="time"
                      disabled={!d.es_laborable}
                      value={d.hora_entrada}
                      onChange={(e) => updateHora(d.n, "hora_entrada", e.target.value)}
                      className={`w-full rounded-md border px-2.5 py-1.5 text-center text-xs font-bold transition-all focus:outline-none focus:ring-2 focus:ring-[#0061bd] ${
                        d.es_laborable
                          ? "border-slate-300 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                          : "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600"
                      }`}
                    />
                  </div>

                  <div className="col-span-5">
                    <input
                      type="time"
                      disabled={!d.es_laborable}
                      value={d.hora_salida}
                      onChange={(e) => updateHora(d.n, "hora_salida", e.target.value)}
                      className={`w-full rounded-md border px-2.5 py-1.5 text-center text-xs font-bold transition-all focus:outline-none focus:ring-2 focus:ring-[#0061bd] ${
                        d.es_laborable
                          ? "border-slate-300 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                          : "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600"
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg bg-red-50 p-2.5 text-xs font-bold text-red-600 dark:bg-red-950/40 dark:text-red-400">
            ⚠️ {error}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            onClick={onCerrar}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Cancelar
          </button>
          <button
            onClick={guardar}
            className="rounded-lg bg-[#004a99] px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-[#0061bd] transition-all dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {horario ? "Guardar cambios" : "Crear horario"}
          </button>
        </div>
      </div>
    </div>
  );
}

