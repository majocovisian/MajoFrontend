"use client";
import { useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2, UserCheck } from "lucide-react";
import { useHorarios, Horario } from "@/features/tiempos/hooks/useHorarios";
import { DIAS } from "src/features/tiempos/dias";
import { SwitchEstado } from "./SwitchEstado";
import { ConfirmDialog } from "./ConfirmDialog";
import { HorarioModal } from "./HorarioModal";
import { AsignarHorarioModal } from "./AsignarHorarioModal";
import { Skeleton } from "@/components/ui/skeleton";
import { TablePagination } from "@/components/shared/TablePagination";

const fmtHora = (v?: string | null) => (v ? v.slice(11, 16) : "--:--");

const PAGE_SIZE = 5;

type FiltroEstado = "activos" | "inactivos" | "todos";

export function HorariosTab() {
  const { horarios, cargando, flashId, crear, actualizar, toggleEstado, eliminar } =
    useHorarios();
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>("activos");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [asignarAbierto, setAsignarAbierto] = useState(false);
  const [editando, setEditando] = useState<Horario | null>(null);
  const [confirm, setConfirm] = useState<{
    mensaje: string;
    accion: () => Promise<any>;
    // Si el servidor pide confirmar el reemplazo de cambios programados.
    reintento?: () => Promise<any>;
  } | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);

  const filtrados = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return horarios.filter((h) => {
      const porNombre = !q || h.nombre.toLowerCase().includes(q);
      const porEstado =
        filtroEstado === "todos"
          ? true
          : filtroEstado === "activos"
            ? h.estado === "activo"
            : h.estado !== "activo";
      return porNombre && porEstado;
    });
  }, [horarios, searchTerm, filtroEstado]);

  const [pagina, setPagina] = useState(1);
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / PAGE_SIZE));
  const paginaActual = Math.min(pagina, totalPaginas);
  const visibles = filtrados.slice(
    (paginaActual - 1) * PAGE_SIZE,
    paginaActual * PAGE_SIZE,
  );

  useEffect(() => {
    setPagina(1);
  }, [searchTerm, filtroEstado]);

  const abrirCrear = () => {
    setEditando(null);
    setModalAbierto(true);
  };

  const abrirEditar = (h: Horario) => {
    setEditando(h);
    setModalAbierto(true);
  };

  const pedirToggle = (h: Horario) => {
    const activar = h.estado !== "activo";
    setConfirm({
      mensaje: `¿Estás seguro de ${activar ? "ACTIVAR" : "DESACTIVAR"} el horario "${h.nombre}"?`,
      accion: () => toggleEstado(h.id),
    });
  };

  const pedirEliminar = (h: Horario) => {
    setConfirm({
      mensaje: `¿Estás seguro de ELIMINAR permanentemente el horario "${h.nombre}"? Esta acción no se puede deshacer.`,
      accion: () => eliminar(h.id),
    });
  };

  const onGuardar = (payload: any) => {
    setErrorGuardar(null);
    const idEditando = editando?.id;
    setConfirm({
      mensaje: editando
        ? `¿Guardar los cambios del horario "${payload.nombre}"?`
        : `¿Crear el nuevo horario "${payload.nombre}"?`,
      accion: () =>
        idEditando ? actualizar(idEditando, payload) : crear(payload),
      reintento: idEditando
        ? () => actualizar(idEditando, { ...payload, confirmar_reemplazo: true })
        : undefined,
    });
  };

  const ejecutarConfirm = async () => {
    if (!confirm) return;
    setProcesando(true);
    try {
      await confirm.accion();
      setModalAbierto(false);
      setConfirm(null);
    } catch (err: any) {
      const data = err?.response?.data;
      if (
        err?.response?.status === 409 &&
        data?.code === "VERSIONES_FUTURAS" &&
        confirm.reintento
      ) {
        // Segunda confirmación: se reemplazarían cambios programados.
        setConfirm({ mensaje: data.message, accion: confirm.reintento });
      } else {
        setConfirm(null);
        setErrorGuardar(
          (Array.isArray(data?.message) ? data.message.join(". ") : data?.message) ||
            "No se pudo completar la acción.",
        );
      }
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
          Listado de horarios
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAsignarAbierto(true)}
            className="flex items-center gap-2 rounded-lg border border-[#004a99] bg-white px-4 py-2 text-sm font-bold text-[#004a99] hover:bg-blue-50 transition-colors dark:border-blue-500 dark:bg-transparent dark:text-blue-300 dark:hover:bg-blue-950/40"
          >
            <UserCheck size={16} /> Asignar horario
          </button>
          <button
            onClick={abrirCrear}
            className="flex items-center gap-2 rounded-lg bg-[#004a99] px-4 py-2 text-sm font-bold text-white hover:bg-[#0061bd] transition-colors dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <Plus size={16} /> Nuevo horario
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-md border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-end">
        <div className="flex-1">
          <label className="mb-1 block text-[10px] font-black uppercase tracking-widest text-slate-400">
            Buscar horario
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Ej: Turno 1"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
        </div>
        <div className="w-full md:w-56">
          <label className="mb-1 block text-[10px] font-black uppercase tracking-widest text-slate-400">
            Estado
          </label>
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value as FiltroEstado)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold uppercase text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="activos" className="dark:bg-slate-900">
              Activos
            </option>
            <option value="inactivos" className="dark:bg-slate-900">
              Inactivos
            </option>
            <option value="todos" className="dark:bg-slate-900">
              Todos
            </option>
          </select>
        </div>
      </div>

      {cargando ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full rounded-md" />
          <Skeleton className="h-20 w-full rounded-md" />
          <Skeleton className="h-20 w-full rounded-md" />
        </div>
      ) : filtrados.length === 0 ? (
        <div className="rounded-md border border-dashed border-slate-300 p-10 text-center text-sm font-bold text-slate-500 dark:border-slate-700 dark:text-slate-400">
          {horarios.length === 0
            ? "No hay horarios creados todavía."
            : "No se encontraron horarios con los filtros actuales."}
        </div>
      ) : (
        <div className="space-y-3">
          {visibles.map((h) => (
            <div
              key={h.id}
              className={`tarjeta-horario flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${
                flashId === String(h.id) ? "flash" : ""
              }`}
            >
              <div className="min-w-0">
                <p className="text-base font-black uppercase text-[#004a99] dark:text-white">
                  {h.nombre}
                </p>
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  {(() => {
                    const laborables = h.horario_dias?.filter((d) => d.es_laborable) || [];
                    if (laborables.length === 0) return "Sin días laborables";

                    const primerEnt = fmtHora(laborables[0].hora_entrada);
                    const primerSal = fmtHora(laborables[0].hora_salida);
                    const esUniforme = laborables.every(
                      (d) => fmtHora(d.hora_entrada) === primerEnt && fmtHora(d.hora_salida) === primerSal
                    );

                    if (esUniforme) {
                      return `${primerEnt} – ${primerSal}`;
                    }
                    return "Horario variable según día";
                  })()}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {DIAS.map((d) => {
                    const dia = h.horario_dias?.find(
                      (x) => x.dia_semana === d.n,
                    );
                    const horaTxt = dia?.es_laborable
                      ? `${fmtHora(dia.hora_entrada)} - ${fmtHora(dia.hora_salida)}`
                      : "No laborable";
                    return (
                      <span
                        key={d.n}
                        title={`${d.label}: ${horaTxt}`}
                        className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-black transition-all ${
                          dia?.es_laborable
                            ? "bg-blue-100 text-[#004a99] dark:bg-blue-900/30 dark:text-blue-300"
                            : "bg-slate-100 text-slate-400 line-through dark:bg-slate-800 dark:text-slate-500"
                        }`}
                      >
                        {d.corto}
                        {dia?.es_laborable && (
                          <span className="ml-1 text-[9px] font-normal opacity-80">
                            ({fmtHora(dia.hora_entrada)})
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>
              <div className="flex items-center gap-2 md:gap-3">
                <button
                  title="Editar horario"
                  onClick={() => abrirEditar(h)}
                  className="rounded-md border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  <Pencil size={16} />
                </button>
                <button
                  title="Eliminar horario"
                  onClick={() => pedirEliminar(h)}
                  className="rounded-md border border-red-200 bg-red-50 p-2 text-red-600 hover:bg-red-100 transition-colors dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-900/50"
                >
                  <Trash2 size={16} />
                </button>
                <SwitchEstado
                  activo={h.estado === "activo"}
                  onChange={() => pedirToggle(h)}
                />
              </div>
            </div>
          ))}
          <div className="rounded-md border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <TablePagination
              currentPage={paginaActual}
              totalPages={totalPaginas}
              totalItems={filtrados.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPagina}
            />
          </div>
        </div>
      )}

      <HorarioModal
        abierto={modalAbierto}
        horario={editando}
        onCerrar={() => setModalAbierto(false)}
        onGuardar={onGuardar}
      />

      {errorGuardar && (
        <div className="fixed bottom-6 left-1/2 z-[70] flex max-w-md -translate-x-1/2 items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-bold text-red-700 shadow-xl dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          <span>⚠️ {errorGuardar}</span>
          <button onClick={() => setErrorGuardar(null)} className="text-red-400 hover:text-red-600">
            ✕
          </button>
        </div>
      )}

      <AsignarHorarioModal
        abierto={asignarAbierto}
        horarios={horarios}
        onCerrar={() => setAsignarAbierto(false)}
      />

      <ConfirmDialog
        abierto={!!confirm}
        mensaje={confirm?.mensaje ?? ""}
        cargando={procesando}
        onCancelar={() => setConfirm(null)}
        onConfirmar={ejecutarConfirm}
      />
    </div>
  );
}
