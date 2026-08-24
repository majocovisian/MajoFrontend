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

export function HorarioModal({ abierto, horario, onCerrar, onGuardar }: Props) {
  const [nombre, setNombre] = useState("");
  const [horaInicio, setHoraInicio] = useState("07:00");
  const [horaFin, setHoraFin] = useState("15:00");
  const [diasSel, setDiasSel] = useState<number[]>([1, 2, 3, 4, 5]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!abierto) return;
    setError(null);
    if (horario) {
      setNombre(horario.nombre);
      setHoraInicio(horario.hora_entrada?.slice(11, 16) ?? "07:00");
      setHoraFin(horario.hora_salida?.slice(11, 16) ?? "15:00");
      setDiasSel(
        horario.horario_dias
          ?.filter((d) => d.es_laborable)
          .map((d) => d.dia_semana) ?? [],
      );
    } else {
      setNombre("");
      setHoraInicio("07:00");
      setHoraFin("15:00");
      setDiasSel([1, 2, 3, 4, 5]);
    }
  }, [abierto, horario]);

  if (!abierto) return null;

  const toggleDia = (n: number) =>
    setDiasSel((prev) =>
      prev.includes(n)
        ? prev.filter((x) => x !== n)
        : [...prev, n].sort((a, b) => a - b),
    );

  const guardar = () => {
    if (!nombre.trim()) return setError("El nombre es obligatorio");
    if (diasSel.length === 0)
      return setError("Selecciona al menos un día laborable");
    onGuardar({
      nombre: nombre.trim(),
      hora_entrada: horaInicio,
      hora_salida: horaFin,
      dias: DIAS.map((d) => ({
        dia_semana: d.n,
        es_laborable: diasSel.includes(d.n),
        hora_entrada: horaInicio,
        hora_salida: horaFin,
      })),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="tarjeta-horario w-full max-w-2xl rounded-md border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-400">
          {horario ? "Editar horario" : "Nuevo horario"}
        </p>
        <h3 className="mt-1 text-xl font-black uppercase text-[#004a99] dark:text-white">
          {horario ? horario.nombre : "Crear turno"}
        </h3>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
              Nombre
            </label>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Turno 9"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
              Hora inicio
            </label>
            <input
              type="time"
              value={horaInicio}
              onChange={(e) => setHoraInicio(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
              Hora fin
            </label>
            <input
              type="time"
              value={horaFin}
              onChange={(e) => setHoraFin(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        <p className="mt-5 text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
          Días
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {DIAS.map((d) => (
            <button
              key={d.n}
              type="button"
              onClick={() => toggleDia(d.n)}
              title={d.label}
              className={`h-10 w-10 rounded-full border text-sm font-black transition-colors ${
                diasSel.includes(d.n)
                  ? "border-[#004a99] bg-[#004a99] text-white dark:border-blue-500 dark:bg-blue-600"
                  : "border-slate-300 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              {d.corto}
            </button>
          ))}
        </div>

        {error && (
          <p className="mt-3 text-sm font-bold text-red-600">{error}</p>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onCerrar}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Cancelar
          </button>
          <button
            onClick={guardar}
            className="rounded-lg bg-[#004a99] px-4 py-2 text-sm font-bold text-white hover:bg-[#0061bd] transition-colors dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {horario ? "Guardar" : "Crear"}
          </button>
        </div>
      </div>
    </div>
  );
}
