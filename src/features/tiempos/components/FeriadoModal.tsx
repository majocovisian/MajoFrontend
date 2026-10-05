// src/features/tiempo/components/FeriadoModal.tsx
"use client";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/axios";
import { Feriado } from "src/features/tiempos/hooks/useFeriados";
interface EmpleadoOpt {
  id_empleado: string;
  nombres: string;
  apellidos: string;
  rol: string;
  grupo: "empleado" | "practicante";
}
interface Props {
  abierto: boolean;
  feriado: Feriado | null;
  idsGrupo?: string[];
  fechaInicial?: string;
  fechaMinima?: string;
  onCerrar: () => void;
  onGuardar: (payload: any) => void;
}
type Tipo = "feriado" | "no_laborable" | "jornada_parcial";
export function FeriadoModal({
  abierto,
  feriado,
  idsGrupo,
  fechaInicial,
  fechaMinima,
  onCerrar,
  onGuardar,
}: Props) {
  const [nombre, setNombre] = useState("");
  const [fecha, setFecha] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [tipo, setTipo] = useState<Tipo>("feriado");
  const [aplicaTodos, setAplicaTodos] = useState(true);
  const [idsSel, setIdsSel] = useState<string[]>([]);
  const [empleados, setEmpleados] = useState<EmpleadoOpt[]>([]);
  const [buscaEmp, setBuscaEmp] = useState("");
  const [esMedioDia, setEsMedioDia] = useState(false);
  const [horaLimite, setHoraLimite] = useState("13:00");
  const [heAplica, setHeAplica] = useState(true);
  const [descripcion, setDescripcion] = useState("");
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!abierto) return;
    setError(null);
    setBuscaEmp("");
    api
      .get<any, EmpleadoOpt[]>("/feriados/empleados")
      .then(setEmpleados)
      .catch(() => setEmpleados([]));
    if (feriado) {
      setNombre(feriado.nombre);
      setFecha(feriado.fecha?.slice(0, 10) ?? "");
      setFechaFin(feriado.fecha_fin?.slice(0, 10) ?? "");
      setTipo(feriado.tipo as Tipo);
      setAplicaTodos(feriado.aplica_todos);
      setIdsSel(
        idsGrupo ?? (feriado.id_empleado ? [String(feriado.id_empleado)] : []),
      );
      setEsMedioDia(feriado.es_medio_dia);
      setHoraLimite(feriado.hora_limite?.slice(11, 16) ?? "13:00");
      setHeAplica(feriado.horas_extras_aplica);
      setDescripcion(feriado.descripcion ?? "");
    } else {
      setNombre("");
      setFecha(fechaInicial ?? "");
      setFechaFin("");
      setTipo("feriado");
      setAplicaTodos(true);
      setIdsSel([]);
      setEsMedioDia(false);
      setHoraLimite("13:00");
      setHeAplica(true);
      setDescripcion("");
    }
  }, [abierto, feriado, idsGrupo, fechaInicial]);
  const cambiarTipo = (t: Tipo) => {
    setTipo(t);
    setEsMedioDia(t === "jornada_parcial");
  };
  const toggleId = (id: string) =>
    setIdsSel((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  const q = buscaEmp.trim().toLowerCase();
  const grupoEmpleados = useMemo(
    () =>
      empleados.filter(
        (e) =>
          e.grupo === "empleado" &&
          `${e.nombres} ${e.apellidos}`.toLowerCase().includes(q),
      ),
    [empleados, q],
  );
  const grupoPracticantes = useMemo(
    () =>
      empleados.filter(
        (e) =>
          e.grupo === "practicante" &&
          `${e.nombres} ${e.apellidos}`.toLowerCase().includes(q),
      ),
    [empleados, q],
  );
  if (!abierto) return null;
  const parcial = tipo === "jornada_parcial";
  const guardar = () => {
    if (!nombre.trim()) return setError("El nombre es obligatorio");
    if (!fecha) return setError("La fecha es obligatoria");
    if (fechaFin && fechaFin < fecha)
      return setError("El fin no puede ser anterior al inicio");
    if (!aplicaTodos && idsSel.length === 0)
      return setError("Selecciona al menos un empleado");
    onGuardar({
      nombre: nombre.trim(),
      fecha,
      fecha_fin: fechaFin || undefined,
      tipo,
      aplica_todos: aplicaTodos,
      id_empleados: aplicaTodos ? undefined : idsSel,
      es_medio_dia: parcial ? true : esMedioDia,
      hora_limite: parcial || esMedioDia ? horaLimite : undefined,
      horas_extras_aplica: heAplica,
      descripcion: descripcion.trim() || undefined,
    });
  };
  const chk = "accent-[#004a99] dark:accent-blue-500";
  const lbl =
    "block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 dark:text-slate-500";
  const CasillaEmpleado = ({ e }: { e: EmpleadoOpt }) => (
    <label className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800">
      <input
        type="checkbox"
        className={chk}
        checked={idsSel.includes(String(e.id_empleado))}
        onChange={() => toggleId(String(e.id_empleado))}
      />
      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
        {e.nombres} {e.apellidos}
      </span>
      <span className="ml-auto text-[9px] font-black uppercase text-slate-400 dark:text-slate-500">
        {e.rol}
      </span>
    </label>
  );
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="tarjeta-horario max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-md border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-400">
          {feriado ? "Editar feriado" : "Nuevo feriado"}
        </p>
        <h3 className="mt-1 text-xl font-black uppercase text-[#004a99] dark:text-white">
          {feriado ? feriado.nombre : "Registrar día"}
        </h3>
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className={lbl}>Nombre</label>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Día del Trabajador"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
          <div>
            <label className={lbl}>Fecha inicio</label>
            <input
              type="date"
              min={fechaMinima}
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className={lbl}>Fecha fin</label>
            <input
              type="date"
              min={fecha || fechaMinima}
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div className="md:col-span-2">
            <label className={lbl}>Tipo</label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => cambiarTipo("feriado")}
                className={`rounded-lg px-4 py-2 text-sm font-black uppercase transition-colors ${
                  tipo === "feriado"
                    ? "bg-red-600 text-white dark:bg-red-700"
                    : "border border-slate-300 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                }`}
              >
                Feriado
              </button>
              <button
                type="button"
                onClick={() => cambiarTipo("no_laborable")}
                className={`rounded-lg px-4 py-2 text-sm font-black uppercase transition-colors ${
                  tipo === "no_laborable"
                    ? "bg-amber-500 text-white dark:bg-amber-600"
                    : "border border-slate-300 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                }`}
              >
                No laborable
              </button>
              <button
                type="button"
                onClick={() => cambiarTipo("jornada_parcial")}
                className={`rounded-lg px-4 py-2 text-sm font-black uppercase transition-colors ${
                  tipo === "jornada_parcial"
                    ? "bg-sky-600 text-white dark:bg-sky-700"
                    : "border border-slate-300 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                }`}
              >
                Jornada parcial
              </button>
            </div>
          </div>
          <div className="md:col-span-2 space-y-3">
            <label className="flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                className={chk}
                checked={aplicaTodos}
                onChange={(e) => setAplicaTodos(e.target.checked)}
              />
              Aplica a todos
            </label>
            {!aplicaTodos && (
              <div className="space-y-2 rounded-lg border border-slate-200 p-3 dark:border-slate-700 dark:bg-slate-800/50">
                <input
                  value={buscaEmp}
                  onChange={(e) => setBuscaEmp(e.target.value)}
                  placeholder="Buscar empleado…"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  Empleados y supervisores ({grupoEmpleados.length})
                </p>
                <div className="max-h-40 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-700">
                  {grupoEmpleados.length === 0 ? (
                    <p className="px-2 py-1 text-xs text-slate-400 dark:text-slate-500">
                      Sin coincidencias
                    </p>
                  ) : (
                    grupoEmpleados.map((e) => (
                      <CasillaEmpleado key={e.id_empleado} e={e} />
                    ))
                  )}
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  Practicantes ({grupoPracticantes.length})
                </p>
                <div className="max-h-28 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-700">
                  {grupoPracticantes.length === 0 ? (
                    <p className="px-2 py-1 text-xs text-slate-400 dark:text-slate-500">
                      Sin practicantes activos
                    </p>
                  ) : (
                    grupoPracticantes.map((e) => (
                      <CasillaEmpleado key={e.id_empleado} e={e} />
                    ))
                  )}
                </div>
                <p className="text-xs font-bold text-[#004a99] dark:text-blue-300">
                  {idsSel.length} seleccionado(s)
                </p>
              </div>
            )}
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  className={chk}
                  checked={parcial ? true : esMedioDia}
                  disabled={parcial}
                  onChange={(e) => setEsMedioDia(e.target.checked)}
                />
                Medio día
              </label>
              {(parcial || esMedioDia) && (
                <input
                  type="time"
                  value={horaLimite}
                  onChange={(e) => setHoraLimite(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              )}
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  className={chk}
                  checked={heAplica}
                  onChange={(e) => setHeAplica(e.target.checked)}
                />
                Genera horas extras
              </label>
              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                Si el empleado decide venir, ese día cuenta como horas extras.
              </p>
            </div>
          </div>
          <div className="md:col-span-2">
            <label className={lbl}>Descripción (opcional)</label>
            <input
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Descripción del feriado…"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
        </div>
        {error && (
          <p className="mt-3 text-sm font-bold text-red-600 dark:text-red-400">
            {error}
          </p>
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
            {feriado ? "Guardar" : "Crear"}
          </button>
        </div>
      </div>
    </div>
  );
}
