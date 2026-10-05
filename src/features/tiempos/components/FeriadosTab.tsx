"use client";
import { useMemo, useState } from "react";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Pencil,
  Plus,
  Trash2,
  X,
  ListChecks,
} from "lucide-react";
import { useFeriados, Feriado } from "../hooks/useFeriados";
import { FeriadoModal } from "./FeriadoModal";
import { ConfirmDialog } from "./ConfirmDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { TablePagination } from "@/components/shared/TablePagination";

dayjs.extend(utc);
dayjs.extend(timezone);

const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const MESES_CORTO = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

const SEMANA = ["L", "M", "Mi", "J", "V", "S", "D"];

const fmtDia = (iso: string) => {
  const d = dayjs.utc(iso);
  return `${d.date()} ${MESES_CORTO[d.month()]} ${d.year()}`;
};

const tipoClase = (t: string) =>
  t === "feriado"
    ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
    : t === "no_laborable"
      ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
      : "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300";

const tipoTexto = (t: string) =>
  t === "feriado"
    ? "Feriado"
    : t === "no_laborable"
      ? "No laborable"
      : "Jornada parcial";

const PAGE_SIZE = 5;

interface Grupo {
  rep: Feriado;
  items: Feriado[];
}

export function FeriadosTab() {
  const { feriados, cargando, flashId, crear, actualizarGrupo, eliminarGrupo } =
    useFeriados();
  const [mesRef, setMesRef] = useState(() => dayjs.utc().startOf("month"));
  const [listaAbierta, setListaAbierta] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<Grupo | null>(null);
  const [fechaInicial, setFechaInicial] = useState<string | undefined>();
  const [confirm, setConfirm] = useState<{
    mensaje: string;
    accion: () => Promise<any>;
  } | null>(null);
  const [procesando, setProcesando] = useState(false);

  const hoyKey = dayjs().tz("America/Lima").format("YYYY-MM-DD");
  const limiteKey = dayjs()
    .tz("America/Lima")
    .subtract(1, "month")
    .format("YYYY-MM-DD");
  const mesMinimo = dayjs.utc(limiteKey).startOf("month");
  const esBloqueado = (fechaIso: string) => fechaIso.slice(0, 10) < limiteKey;

  const porDia = useMemo(() => {
    const map = new Map<string, Feriado>();
    for (const f of feriados) {
      const start = dayjs.utc(f.fecha);
      const end = f.fecha_fin ? dayjs.utc(f.fecha_fin) : start;
      let cur = start;
      let guard = 0;
      while (!cur.isAfter(end, "day") && guard < 62) {
        map.set(cur.format("YYYY-MM-DD"), f);
        cur = cur.add(1, "day");
        guard++;
      }
    }
    return map;
  }, [feriados]);

  const grupos = useMemo(() => {
    const map = new Map<string, Feriado[]>();
    for (const f of feriados) {
      const k = [
        f.nombre,
        f.fecha.slice(0, 10),
        f.fecha_fin?.slice(0, 10) ?? "",
        f.tipo,
        f.aplica_todos ? "T" : "P",
      ].join("|");
      const arr = map.get(k) ?? [];
      arr.push(f);
      map.set(k, arr);
    }
    return [...map.values()]
      .map((items) => ({ rep: items[0], items }))
      .sort((a, b) => a.rep.fecha.localeCompare(b.rep.fecha));
  }, [feriados]);

  const celdas = useMemo(() => {
    const inicio = mesRef.startOf("month");
    const offset = (inicio.day() + 6) % 7;
    const start = inicio.subtract(offset, "day");
    return Array.from({ length: 42 }, (_, i) => start.add(i, "day"));
  }, [mesRef]);

  const totalPaginasLista = Math.max(1, Math.ceil(grupos.length / PAGE_SIZE));
  const paginaLista = Math.min(pagina, totalPaginasLista);
  const gruposVisibles = grupos.slice(
    (paginaLista - 1) * PAGE_SIZE,
    paginaLista * PAGE_SIZE,
  );

  const nombresGrupo = (g: Grupo) =>
    g.items
      .map((i) =>
        i.usuario?.usuario_detalle
          ? `${i.usuario.usuario_detalle.nombres} ${i.usuario.usuario_detalle.apellidos}`
          : "—",
      )
      .join(", ");

  const abrirCrear = (fecha?: string) => {
    setEditando(null);
    setFechaInicial(fecha);
    setModalAbierto(true);
  };

  const abrirEditar = (g: Grupo) => {
    setEditando(g);
    setModalAbierto(true);
  };

  const pedirEliminar = (g: Grupo) => {
    setConfirm({
      mensaje: `¿Eliminar "${g.rep.nombre}" (${fmtDia(g.rep.fecha)})${g.items.length > 1 ? ` para ${g.items.length} empleados` : ""}? Se quitará de todos los calendarios.`,
      accion: () => eliminarGrupo(g.rep.id),
    });
  };

  const onGuardar = (payload: any) => {
    setConfirm({
      mensaje: editando
        ? `¿Guardar los cambios de "${payload.nombre}"?`
        : `¿Registrar "${payload.nombre}" como ${tipoTexto(payload.tipo).toUpperCase()}${payload.aplica_todos ? " para TODOS" : ` para ${payload.id_empleados?.length ?? 0} empleado(s)`}?`,
      accion: () =>
        editando ? actualizarGrupo(editando.rep.id, payload) : crear(payload),
    });
  };

  const ejecutarConfirm = async () => {
    if (!confirm) return;
    setProcesando(true);
    try {
      await confirm.accion();
      setModalAbierto(false);
    } finally {
      setProcesando(false);
      setConfirm(null);
    }
  };

  const exportarCSV = () => {
    const rows = [
      ["nombre", "fecha_inicio", "fecha_fin", "tipo", "horas_extras_aplica"],
      ...feriados.map((f) => [
        f.nombre,
        f.fecha.slice(0, 10),
        f.fecha_fin?.slice(0, 10) ?? " ",
        f.tipo,
        f.horas_extras_aplica ? "si" : "no",
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "feriados.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
          Calendario de feriados
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => setListaAbierta(true)}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <ListChecks size={15} /> Gestionar
          </button>
          <button
            onClick={exportarCSV}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <Download size={15} /> Exportar
          </button>
          <button
            onClick={() => abrirCrear()}
            className="flex items-center gap-2 rounded-lg bg-[#004a99] px-4 py-2 text-sm font-bold text-white hover:bg-[#0061bd] transition-colors dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <Plus size={16} /> Nuevo feriado
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <button
          onClick={() => setMesRef((m) => m.subtract(1, "month"))}
          disabled={!mesRef.isAfter(mesMinimo, "month")}
          className="rounded-md border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <ChevronLeft size={16} />
        </button>
        <p className="text-sm font-black uppercase text-[#004a99] dark:text-white">
          {MESES[mesRef.month()]} {mesRef.year()}
        </p>
        <button
          onClick={() => setMesRef((m) => m.add(1, "month"))}
          className="rounded-md border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {cargando ? (
        <Skeleton className="h-80 w-full rounded-md" />
      ) : (
        <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800">
            {SEMANA.map((d) => (
              <div
                key={d}
                className="py-2 text-center text-[10px] font-black uppercase tracking-widest text-slate-400"
              >
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {celdas.map((c, i) => {
              const key = c.format("YYYY-MM-DD");
              const fer = porDia.get(key);
              const enMes = c.month() === mesRef.month();
              const bloqueado = key < limiteKey;
              const grupoDelDia = fer
                ? grupos.find((x) =>
                    x.items.some((it) => String(it.id) === String(fer.id)),
                  )
                : undefined;
              return (
                <div
                  key={i}
                  onClick={() => {
                    if (bloqueado) return;
                    if (grupoDelDia) abrirEditar(grupoDelDia);
                    else abrirCrear(key);
                  }}
                  title={
                    fer
                      ? `${fer.nombre} (${tipoTexto(fer.tipo)})`
                      : bloqueado
                        ? "No se pueden registrar feriados con más de 1 mes de antigüedad"
                        : "Crear feriado en este día"
                  }
                  className={`group relative min-h-16 border-b border-r border-slate-100 p-1.5 dark:border-slate-800 ${
                    enMes
                      ? "bg-white dark:bg-slate-900"
                      : "bg-slate-50 opacity-50 dark:bg-slate-800"
                  } ${bloqueado ? "cursor-not-allowed" : "cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60"} ${key === hoyKey ? "ring-2 ring-inset ring-[#0061bd]" : ""}`}
                >
                  <p className="text-[11px] font-black text-slate-500 dark:text-slate-400">
                    {c.date()}
                  </p>
                  {fer && (
                    <span
                      className={`mt-1 block truncate rounded px-1 py-0.5 text-[9px] font-black uppercase ${tipoClase(fer.tipo)}`}
                    >
                      {fer.es_medio_dia ? "½ " : ""}
                      {fer.nombre}
                    </span>
                  )}
                  {/* ✅ Borrar directamente desde la celda (antes solo se podía editar
                      aquí; borrar solo era posible desde la lista de "Próximos",
                      que no incluye feriados/no laborables pasados o más allá de los 8 próximos). */}
                  {grupoDelDia && !bloqueado && (
                    <button
                      type="button"
                      title="Eliminar"
                      onClick={(e) => {
                        e.stopPropagation();
                        pedirEliminar(grupoDelDia);
                      }}
                      className="absolute right-1 top-1 rounded-full bg-white p-1 text-red-500 opacity-0 shadow-sm ring-1 ring-slate-200 transition-opacity group-hover:opacity-100 hover:bg-red-50 dark:bg-slate-800 dark:text-red-400 dark:ring-slate-700 dark:hover:bg-red-900/20"
                    >
                      <Trash2 size={11} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {listaAbierta && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="tarjeta-horario flex max-h-[90vh] w-full max-w-2xl flex-col rounded-md border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-5 dark:border-slate-800">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-400">
                  Feriados creados
                </p>
                <h3 className="mt-1 text-lg font-black uppercase text-[#004a99] dark:text-white">
                  Gestionar feriados
                </h3>
              </div>
              <button
                title="Cerrar"
                onClick={() => setListaAbierta(false)}
                className="rounded-md border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto p-5">
              {grupos.length === 0 ? (
                <p className="rounded-md border border-dashed border-slate-300 p-6 text-center text-sm font-bold text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  No hay feriados registrados.
                </p>
              ) : (
                gruposVisibles.map((g) => (
                  <div
                    key={g.rep.id}
                    className={`tarjeta-horario flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${
                      flashId === String(g.rep.id) ? "flash" : ""
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-black uppercase text-[#004a99] dark:text-white">
                        {g.rep.nombre}
                      </p>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {fmtDia(g.rep.fecha)}
                        {g.rep.fecha_fin ? ` → ${fmtDia(g.rep.fecha_fin)}` : ""}
                        {" · "}
                        {g.rep.aplica_todos ? "Todos" : nombresGrupo(g)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {!g.rep.aplica_todos && g.items.length > 1 && (
                        <span className="rounded bg-slate-100 px-2 py-1 text-[10px] font-black text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {g.items.length} emp.
                        </span>
                      )}
                      <span
                        className={`rounded px-2 py-1 text-[10px] font-black uppercase ${tipoClase(g.rep.tipo)}`}
                      >
                        {tipoTexto(g.rep.tipo)}
                      </span>
                      {g.rep.horas_extras_aplica && (
                        <span className="rounded bg-blue-100 px-2 py-1 text-[10px] font-black uppercase text-[#004a99] dark:bg-blue-900/30 dark:text-blue-300">
                          HE
                        </span>
                      )}
                      {esBloqueado(g.rep.fecha) ? (
                        <span className="rounded bg-slate-100 px-2 py-1 text-[10px] font-black uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                          Bloqueado
                        </span>
                      ) : (
                        <>
                      <button
                        title="Editar"
                        onClick={() => abrirEditar(g)}
                        className="rounded-md border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        title="Eliminar"
                        onClick={() => pedirEliminar(g)}
                        className="rounded-md border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-900/20"
                      >
                        <Trash2 size={14} />
                      </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
            <TablePagination
              currentPage={paginaLista}
              totalPages={totalPaginasLista}
              totalItems={grupos.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPagina}
            />
          </div>
        </div>
      )}

      <FeriadoModal
        abierto={modalAbierto}
        feriado={editando?.rep ?? null}
        fechaInicial={fechaInicial}
        fechaMinima={limiteKey}
        idsGrupo={editando?.items.map((i) => String(i.id_empleado))}
        onCerrar={() => setModalAbierto(false)}
        onGuardar={onGuardar}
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
