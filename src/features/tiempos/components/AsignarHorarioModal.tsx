"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { api } from "@/lib/axios";
import { getAvatarUrl } from "@/lib/media";
import { Horario } from "@/features/tiempos/hooks/useHorarios";
import { ConfirmDialog } from "./ConfirmDialog";
import { TablePagination } from "@/components/shared/TablePagination";

interface Props {
  abierto: boolean;
  horarios: Horario[];
  onCerrar: () => void;
}

interface EmpleadoAsignacion {
  id_empleado: string;
  nombres: string;
  apellidos: string;
  url_foto_perfil?: string | null;
  rol: { nombre: string } | null;
  campana: { nombre: string } | null;
  horario: { id: string; nombre: string } | null;
}

type FiltroAsignacion = "todos" | "asignados" | "no_asignados";

const PAGE_SIZE = 8;

const nombreCompleto = (e: EmpleadoAsignacion) =>
  `${e.nombres} ${e.apellidos}`.trim();

function AvatarEmpleado({ e }: { e: EmpleadoAsignacion }) {
  const [fallo, setFallo] = useState(false);
  const url = e.url_foto_perfil ? getAvatarUrl(e.url_foto_perfil) : null;
  const iniciales = `${e.nombres.trim()[0] ?? ""}${e.apellidos.trim()[0] ?? ""}`.toUpperCase();
  if (url && !fallo) {
    return (
      <img
        src={url}
        alt=""
        onError={() => setFallo(true)}
        className="h-9 w-9 shrink-0 rounded-full bg-slate-200 object-cover dark:bg-slate-700"
      />
    );
  }
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#004a99] text-xs font-bold text-white dark:bg-blue-700">
      {iniciales || "?"}
    </div>
  );
}

export function AsignarHorarioModal({ abierto, horarios, onCerrar }: Props) {
  const [empleados, setEmpleados] = useState<EmpleadoAsignacion[]>([]);
  const [cargando, setCargando] = useState(false);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [busqueda, setBusqueda] = useState("");
  const [filtroHorario, setFiltroHorario] = useState("todos"); // "todos" | "sin" | id
  const [filtroAsignacion, setFiltroAsignacion] =
    useState<FiltroAsignacion>("todos");
  const [pagina, setPagina] = useState(1);

  // Empleado al que se le está eligiendo horario y el horario elegido
  const [editando, setEditando] = useState<EmpleadoAsignacion | null>(null);
  const [nuevoHorarioId, setNuevoHorarioId] = useState("");
  const [confirmando, setConfirmando] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [errorAsignar, setErrorAsignar] = useState<string | null>(null);

  const horariosActivos = useMemo(
    () => horarios.filter((h) => h.estado === "activo"),
    [horarios],
  );

  const cargar = useCallback(async () => {
    setCargando(true);
    setErrorCarga(null);
    try {
      const r: any = await api.get("/horarios/asignaciones");
      setEmpleados(Array.isArray(r) ? r : (r?.data ?? []));
    } catch {
      setErrorCarga("No se pudo cargar la lista de empleados.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (!abierto) return;
    setBusqueda("");
    setFiltroHorario("todos");
    setFiltroAsignacion("todos");
    setPagina(1);
    setEditando(null);
    setConfirmando(false);
    setErrorAsignar(null);
    cargar();
  }, [abierto, cargar]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return empleados.filter((e) => {
      if (q && !nombreCompleto(e).toLowerCase().includes(q)) return false;
      if (filtroAsignacion === "asignados" && !e.horario) return false;
      if (filtroAsignacion === "no_asignados" && e.horario) return false;
      if (filtroHorario === "sin") return !e.horario;
      if (filtroHorario !== "todos") return e.horario?.id === filtroHorario;
      return true;
    });
  }, [empleados, busqueda, filtroHorario, filtroAsignacion]);

  useEffect(() => {
    setPagina(1);
  }, [busqueda, filtroHorario, filtroAsignacion]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / PAGE_SIZE));
  const paginaActual = Math.min(pagina, totalPaginas);
  const visibles = filtrados.slice(
    (paginaActual - 1) * PAGE_SIZE,
    paginaActual * PAGE_SIZE,
  );

  if (!abierto) return null;

  const abrirSeleccion = (e: EmpleadoAsignacion) => {
    setEditando(e);
    setNuevoHorarioId("");
    setErrorAsignar(null);
  };

  const horarioElegido = horariosActivos.find((h) => h.id === nuevoHorarioId);

  const mensajeConfirmacion = () => {
    if (!editando || !horarioElegido) return "";
    return editando.horario
      ? `¿Cambiar el horario de ${nombreCompleto(editando)} de "${editando.horario.nombre}" a "${horarioElegido.nombre}"? El nuevo horario aplica desde hoy.`
      : `¿Asignar el horario "${horarioElegido.nombre}" a ${nombreCompleto(editando)}? Aplica desde hoy.`;
  };

  const ejecutarAsignacion = async () => {
    if (!editando || !horarioElegido) return;
    setProcesando(true);
    setErrorAsignar(null);
    try {
      await api.post("/horarios/asignar", {
        id_empleado: editando.id_empleado,
        id_horario: horarioElegido.id,
      });
      setConfirmando(false);
      setEditando(null);
      await cargar();
    } catch (err: any) {
      setConfirmando(false);
      setErrorAsignar(
        err?.response?.data?.message || "No se pudo asignar el horario.",
      );
    } finally {
      setProcesando(false);
    }
  };

  const selectCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100";
  const labelCls =
    "mb-1 block text-[10px] font-black uppercase tracking-widest text-slate-400";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="tarjeta-horario flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-400">
              Horarios
            </p>
            <h3 className="text-xl font-black uppercase text-[#004a99] dark:text-white">
              Asignar horario
            </h3>
          </div>
          <button
            onClick={onCerrar}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            ✕
          </button>
        </div>

        <div className="grid gap-3 border-b border-slate-100 p-4 dark:border-slate-800 md:grid-cols-3">
          <div>
            <label className={labelCls}>Buscar empleado</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Nombre o apellido"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Horario</label>
            <select
              value={filtroHorario}
              onChange={(e) => setFiltroHorario(e.target.value)}
              className={selectCls}
            >
              <option value="todos">Todos</option>
              <option value="sin">Sin horario</option>
              {horarios.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Asignación</label>
            <select
              value={filtroAsignacion}
              onChange={(e) =>
                setFiltroAsignacion(e.target.value as FiltroAsignacion)
              }
              className={selectCls}
            >
              <option value="todos">Todos</option>
              <option value="asignados">Asignados</option>
              <option value="no_asignados">No asignados</option>
            </select>
          </div>
        </div>

        {errorAsignar && (
          <div className="mx-4 mt-3 rounded-lg bg-red-50 p-2.5 text-xs font-bold text-red-600 dark:bg-red-950/40 dark:text-red-400">
            ⚠️ {errorAsignar}
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-slate-50 text-[11px] font-black uppercase tracking-wider text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-2.5">Empleado</th>
                <th className="px-4 py-2.5">Rol</th>
                <th className="px-4 py-2.5">Horario asignado</th>
                <th className="px-4 py-2.5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {cargando && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-xs text-slate-500">
                    Cargando empleados…
                  </td>
                </tr>
              )}
              {errorCarga && !cargando && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-xs font-bold text-red-600">
                    {errorCarga}
                  </td>
                </tr>
              )}
              {!cargando && !errorCarga && visibles.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-xs text-slate-500">
                    No hay empleados con esos filtros.
                  </td>
                </tr>
              )}
              {!cargando &&
                visibles.map((e) => (
                  <tr key={e.id_empleado}>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-3">
                        <AvatarEmpleado e={e} />
                        <div className="min-w-0 font-bold text-slate-800 dark:text-slate-100">
                          {nombreCompleto(e)}
                          {e.campana?.nombre && (
                            <span className="block text-[11px] font-medium text-slate-400">
                              {e.campana.nombre}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                      {e.rol?.nombre ?? "—"}
                    </td>
                    <td className="px-4 py-2.5">
                      {e.horario ? (
                        <span className="rounded bg-blue-50 px-2 py-0.5 text-xs font-bold text-[#004a99] dark:bg-blue-900/30 dark:text-blue-300">
                          {e.horario.nombre}
                        </span>
                      ) : (
                        <span className="text-xs font-semibold italic text-slate-400">
                          No tiene horario
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        onClick={() => abrirSeleccion(e)}
                        className="rounded-lg border border-[#004a99] px-3 py-1 text-xs font-bold text-[#004a99] transition-colors hover:bg-[#004a99] hover:text-white dark:border-blue-500 dark:text-blue-300 dark:hover:bg-blue-600 dark:hover:text-white"
                      >
                        {e.horario ? "Cambiar" : "Asignar"}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <TablePagination
          currentPage={paginaActual}
          totalPages={totalPaginas}
          totalItems={filtrados.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPagina}
        />

        <div className="flex justify-end border-t border-slate-100 p-4 dark:border-slate-800">
          <button
            onClick={onCerrar}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Cerrar
          </button>
        </div>
      </div>

      {/* Paso 1: elegir el horario */}
      {editando && !confirmando && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
          <div className="tarjeta-horario w-full max-w-sm rounded-md border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-400">
              {editando.horario ? "Cambiar horario" : "Asignar horario"}
            </p>
            <div className="mt-3 flex items-center gap-3">
              <AvatarEmpleado e={editando} />
              <p className="text-sm font-black text-slate-800 dark:text-slate-100">
                {nombreCompleto(editando)}
              </p>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Horario actual:{" "}
              <b>{editando.horario ? editando.horario.nombre : "No tiene horario"}</b>
            </p>
            <label className={`${labelCls} mt-4`}>Nuevo horario</label>
            <select
              value={nuevoHorarioId}
              onChange={(e) => setNuevoHorarioId(e.target.value)}
              className={selectCls}
            >
              <option value="">Selecciona un horario…</option>
              {horariosActivos
                .filter((h) => h.id !== editando.horario?.id)
                .map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.nombre}
                  </option>
                ))}
            </select>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setEditando(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                Cancelar
              </button>
              <button
                onClick={() => setConfirmando(true)}
                disabled={!horarioElegido}
                className="rounded-lg bg-[#004a99] px-4 py-2 text-sm font-bold text-white hover:bg-[#0061bd] disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                Continuar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Paso 2: confirmación */}
      <ConfirmDialog
        abierto={confirmando}
        mensaje={mensajeConfirmacion()}
        cargando={procesando}
        onConfirmar={ejecutarAsignacion}
        onCancelar={() => setConfirmando(false)}
      />
    </div>
  );
}
