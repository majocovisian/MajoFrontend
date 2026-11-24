"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, FileDown, Search, SquarePen, Trash2, Upload, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { textoSobre } from "../lib/coloresEstado";
import { EXTENSIONES_ACEPTADAS, formatearFecha } from "../lib/leerExcelBase";
import type { AsesorBase, BaseCargada, EstadoBase, RegistroBase } from "../types/bases.types";
import { BasesAsignarModal } from "./BasesAsignarModal";
import { BasesEditarModal } from "./BasesEditarModal";
import { BasesDescartarModal } from "./BasesDescartarModal";
import { BasesEliminarModal } from "./BasesEliminarModal";
import { BasesExportarModal } from "./BasesExportarModal";

type BasesTableProps = {
  base: BaseCargada;
  error: string | null;
  onSubirNuevo: (archivo: File) => void;
  onCambiarEstado: (fila: number, estado: string | null) => void;
  onActualizarRegistro: (fila: number, cambios: Partial<Omit<RegistroBase, "fila">>) => void;
  onAsignar: (reparto: { asesor: AsesorBase; cantidad: number }[]) => Promise<void>;
  onEliminar: (fila: number) => void;
  onDescartar: () => void;
  estados: EstadoBase[];
};

const OPCIONES_POR_PAGINA = [10, 20, 50, 100];

const normalizar = (valor: string) =>
  valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const SIN_ESTADO = "sin-estado";


const COLUMNAS = ["#", "Estado", "Observaciones", "DNI", "Nombre", "Número", "Fibra", "F. Planificación", "Operador", "Acciones"];

const formato = new Intl.NumberFormat("es-ES");

const BOTON_BASE =
  "flex h-9 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50";

const BOTON_PELIGRO =
  "border-rose-200 bg-white text-rose-600 hover:border-rose-300 hover:bg-rose-50 focus-visible:ring-rose-400 dark:border-rose-500/30 dark:bg-slate-900 dark:text-rose-300 dark:hover:bg-rose-500/10";

const BOTON_SECUNDARIO =
  "border-[#004a99]/30 bg-white text-[#004a99] hover:border-[#004a99]/50 hover:bg-[#004a99]/5 focus-visible:ring-[#0061bd] dark:border-blue-300/30 dark:bg-slate-900 dark:text-blue-200 dark:hover:bg-blue-300/10";

const BOTON_EXCEL =
  "border-emerald-600 bg-emerald-600 text-white hover:border-emerald-700 hover:bg-emerald-700 focus-visible:ring-emerald-500 disabled:hover:bg-emerald-600";

const BOTON_PRINCIPAL =
  "border-[#004a99] bg-[#004a99] text-white hover:border-[#0061bd] hover:bg-[#0061bd] focus-visible:ring-[#0061bd] disabled:hover:bg-[#004a99]";

function paginasVisibles(actual: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const paginas = new Set([1, total, actual - 1, actual, actual + 1].filter((p) => p >= 1 && p <= total));
  const ordenadas = [...paginas].sort((a, b) => a - b);
  return ordenadas.flatMap((p, i) => (i > 0 && p - ordenadas[i - 1] > 1 ? ["…" as const, p] : [p]));
}

const COLOR_FIBRA: Record<string, string> = {
  FTTH: "text-emerald-600 dark:text-emerald-400",
  NEBA: "text-[#0061bd] dark:text-blue-300",
  NEBAL: "text-[#0061bd] dark:text-blue-300",
};

export function BasesTable({
  base,
  error,
  onSubirNuevo,
  onCambiarEstado,
  onActualizarRegistro,
  onAsignar,
  onEliminar,
  onDescartar,
  estados,
}: BasesTableProps) {
  const filtrosEstado = useMemo(
    () => [
      { value: "todos", label: "Todos los estados" },
      { value: SIN_ESTADO, label: "Sin estado" },
      ...estados.map((e) => ({ value: String(e.id), label: e.nombre })),
    ],
    [estados],
  );
  const [editando, setEditando] = useState<RegistroBase | null>(null);
  const [asignando, setAsignando] = useState(false);
  const [eliminando, setEliminando] = useState<RegistroBase | null>(null);
  const [exportando, setExportando] = useState(false);
  const [descartando, setDescartando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(OPCIONES_POR_PAGINA[1]);
  const inputArchivo = useRef<HTMLInputElement>(null);

  const filtrados = useMemo(() => {
    const palabras = normalizar(busqueda).split(/\s+/).filter(Boolean);
    const nombreEstado = new Map(estados.map((e) => [String(e.id), e.nombre]));
    return base.registros.filter((r) => {
      if (filtroEstado === SIN_ESTADO && r.estado) return false;
      if (filtroEstado !== "todos" && filtroEstado !== SIN_ESTADO && r.estado !== filtroEstado) return false;
      if (palabras.length === 0) return true;
      const texto = normalizar(
        [
          r.fila,
          r.dni,
          r.nombre,
          r.numero,
          r.fibra,
          r.operador,
          r.observaciones,
          r.archivo,
          formatearFecha(r.fecha, r.fechaTexto),
          r.estado ? nombreEstado.get(r.estado) : "sin estado",
        ].join(" "),
      );
      return palabras.every((palabra) => texto.includes(palabra));
    });
  }, [base.registros, busqueda, filtroEstado, estados]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
  const paginaActual = Math.min(pagina, totalPaginas);
  const desde = (paginaActual - 1) * porPagina;
  const visibles = filtrados.slice(desde, desde + porPagina);

  return (
    <section className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <span className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            <CheckCircle2 size={14} />
            {formato.format(base.registros.length)} Registros Cargados
          </span>
          <div className="relative w-full sm:w-72">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                setPagina(1);
              }}
              placeholder="Buscar en la tabla..."
              aria-label="Buscar registros"
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs font-semibold text-slate-900 placeholder:font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <select
            value={filtroEstado}
            onChange={(e) => {
              setFiltroEstado(e.target.value);
              setPagina(1);
            }}
            aria-label="Filtrar por estado"
            className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0061bd] sm:w-44 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {filtrosEstado.map((opcion) => (
              <option key={opcion.value} value={opcion.value}>
                {opcion.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setDescartando(true)} className={cn(BOTON_BASE, BOTON_PELIGRO)}>
            <Trash2 size={14} />
            Descartar base
          </button>
          <span aria-hidden className="mx-1 hidden h-6 w-px bg-slate-200 sm:block dark:bg-slate-700" />
          <button type="button" onClick={() => inputArchivo.current?.click()} className={cn(BOTON_BASE, BOTON_SECUNDARIO)}>
            <Upload size={14} />
            Subir nuevo Excel
          </button>
          <button
            type="button"
            onClick={() => setExportando(true)}
            disabled={base.registros.length === 0}
            className={cn(BOTON_BASE, BOTON_EXCEL)}
          >
            <FileDown size={14} />
            Exportar Excel
          </button>
          <button
            type="button"
            onClick={() => setAsignando(true)}
            disabled={base.registros.length === 0}
            className={cn(BOTON_BASE, BOTON_PRINCIPAL)}
          >
            <UserPlus size={14} />
            Asignar
          </button>
          <input
            ref={inputArchivo}
            type="file"
            accept={EXTENSIONES_ACEPTADAS.join(",")}
            onChange={(e) => {
              const archivo = e.target.files?.[0];
              e.target.value = "";
              if (archivo) {
                setPagina(1);
                onSubirNuevo(archivo);
              }
            }}
            className="sr-only"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="mx-4 mb-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-xs">
          <thead>
            <tr className="bg-[#0a2a8c] text-white">
              {COLUMNAS.map((columna, index) => (
                <th
                  key={columna}
                  className={cn(
                    "border-r border-white/10 px-3 py-3 text-left text-[10px] font-black uppercase tracking-wider last:border-r-0",
                    index === 0 && "w-12 text-center",
                  )}
                >
                  {columna}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibles.length > 0 ? (
              visibles.map((registro, index) => (
                <FilaRegistro
                  key={registro.fila}
                  numero={desde + index + 1}
                  registro={registro}
                  onCambiarEstado={onCambiarEstado}
                  onEditar={() => setEditando(registro)}
                  onEliminar={() => setEliminando(registro)}
                  estados={estados}
                />
              ))
            ) : (
              <tr>
                <td colSpan={COLUMNAS.length} className="py-10 text-center text-sm font-medium text-slate-400 dark:text-slate-500">
                  No se encontraron registros con los filtros actuales.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <footer className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <label className="flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400">
          Mostrar
          <select
            value={porPagina}
            onChange={(e) => {
              setPorPagina(Number(e.target.value));
              setPagina(1);
            }}
            className="h-8 cursor-pointer rounded-md border border-slate-200 bg-white px-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {OPCIONES_POR_PAGINA.map((opcion) => (
              <option key={opcion} value={opcion}>
                {opcion}
              </option>
            ))}
          </select>
          por página
        </label>
        <p className="font-medium text-slate-500 dark:text-slate-400">
          Mostrando{" "}
          <b className="text-slate-900 dark:text-white">
            {filtrados.length === 0 ? 0 : desde + 1} a {desde + visibles.length}
          </b>{" "}
          de <b className="text-slate-900 dark:text-white">{formato.format(filtrados.length)}</b> registros
          <span className="mx-2 text-slate-300 dark:text-slate-600">|</span>
          <span className="text-[#0061bd] dark:text-blue-300">
            {base.archivos.length > 1 ? `Archivos cargados (${base.archivos.length}):` : "Hoja activa:"}
          </span>{" "}
          <b className="text-slate-900 dark:text-white" title={base.archivos.join("\n")}>
            {base.archivos.length > 2
              ? `${base.archivos.slice(-2).join(", ")} y ${base.archivos.length - 2} más`
              : base.archivos.join(", ")}
          </b>
        </p>
        </div>
        <nav aria-label="Paginación" className="flex flex-wrap items-center gap-1">
          <BotonPagina disabled={paginaActual === 1} onClick={() => setPagina(paginaActual - 1)}>
            Anterior
          </BotonPagina>
          {paginasVisibles(paginaActual, totalPaginas).map((p, i) =>
            p === "…" ? (
              <span key={`e${i}`} className="px-1.5 text-slate-400">
                …
              </span>
            ) : (
              <BotonPagina key={p} activa={p === paginaActual} onClick={() => setPagina(p)}>
                {p}
              </BotonPagina>
            ),
          )}
          <BotonPagina disabled={paginaActual === totalPaginas} onClick={() => setPagina(paginaActual + 1)}>
            Siguiente
          </BotonPagina>
        </nav>
      </footer>

      {asignando && (
        <BasesAsignarModal disponibles={base.registros.length} onConfirmar={onAsignar} onClose={() => setAsignando(false)} />
      )}

      {exportando && (
        <BasesExportarModal
          todos={base.registros}
          filtrados={filtrados}
          estados={estados}
          onClose={() => setExportando(false)}
        />
      )}

      {descartando && (
        <BasesDescartarModal cantidad={base.registros.length} onConfirmar={onDescartar} onClose={() => setDescartando(false)} />
      )}

      {eliminando && (
        <BasesEliminarModal
          registro={eliminando}
          onConfirmar={() => onEliminar(eliminando.fila)}
          onClose={() => setEliminando(null)}
        />
      )}

      {editando && (
        <BasesEditarModal
          registro={editando}
          otrosNumeros={new Set(base.registros.filter((r) => r.fila !== editando.fila).map((r) => r.numero))}
          onGuardar={(cambios) => onActualizarRegistro(editando.fila, cambios)}
          onClose={() => setEditando(null)}
        />
      )}
    </section>
  );
}

type FilaRegistroProps = {
  numero: number;
  registro: RegistroBase;
  onCambiarEstado: (fila: number, estado: string | null) => void;
  onEditar: () => void;
  onEliminar: () => void;
  estados: EstadoBase[];
};

function FilaRegistro({ numero, registro, onCambiarEstado, onEditar, onEliminar, estados }: FilaRegistroProps) {
  const estado = estados.find((e) => String(e.id) === registro.estado);
  const celda = "border-r border-slate-100 px-3 py-2.5 last:border-r-0 dark:border-slate-800";

  return (
    <tr className="border-b border-slate-100 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50">
      <td className={cn(celda, "text-center font-semibold tabular-nums text-slate-400")}>{numero}</td>
      <td className={celda}>
        <select
          value={registro.estado ?? ""}
          onChange={(e) => onCambiarEstado(registro.fila, e.target.value || null)}
          aria-label={`Estado de ${registro.nombre || registro.dni}`}
          style={estado ? { backgroundColor: estado.color, borderColor: estado.color, color: textoSobre(estado.color) } : undefined}
          className={cn(
            "h-8 w-44 cursor-pointer rounded-md border px-2 text-[10px] font-black uppercase focus:outline-none focus:ring-2 focus:ring-[#0061bd]",
            !estado && "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
          )}
        >
          <option value="" className="bg-white text-slate-700">
            Sin estado
          </option>
          {estados.map((opcion) => (
            <option key={opcion.id} value={String(opcion.id)} className="bg-white text-slate-700">
              {opcion.nombre}
            </option>
          ))}
        </select>
      </td>
      <td
        className={cn(celda, "max-w-56 truncate", registro.observaciones ? "font-semibold text-slate-700 dark:text-slate-200" : "text-slate-400")}
        title={registro.observaciones || undefined}
      >
        {registro.observaciones || "—"}
      </td>
      <td className={cn(celda, "font-mono text-[11px] font-semibold text-[#0a2a8c] dark:text-blue-300")}>{registro.dni || "—"}</td>
      <td className={cn(celda, "max-w-56 truncate font-bold uppercase text-slate-800 dark:text-slate-100")} title={registro.nombre}>
        {registro.nombre || "—"}
      </td>
      <td className={cn(celda, "font-mono text-[11px] font-semibold tabular-nums text-slate-700 dark:text-slate-200")}>
        {registro.numero || "—"}
      </td>
      <td className={cn(celda, "font-black", COLOR_FIBRA[registro.fibra] ?? "text-slate-600 dark:text-slate-300")}>
        {registro.fibra || "—"}
      </td>
      <td
        className={cn(
          celda,
          "max-w-52 truncate tabular-nums",
          registro.fecha ? "font-semibold text-slate-600 dark:text-slate-300" : "italic text-amber-700 dark:text-amber-300",
        )}
        title={registro.fechaTexto || undefined}
      >
        {formatearFecha(registro.fecha, registro.fechaTexto) || "—"}
      </td>
      <td className={cn(celda, "font-bold uppercase text-slate-700 dark:text-slate-200")}>{registro.operador || "—"}</td>
      <td className={celda}>
        <div className="flex items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={onEditar}
            aria-label={`Editar ${registro.nombre || registro.dni}`}
            title="Editar"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-slate-600 transition-colors hover:border-amber-500 hover:bg-amber-500 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <SquarePen size={14} />
            Editar
          </button>
          <button
            type="button"
            onClick={onEliminar}
            aria-label={`Eliminar ${registro.nombre || registro.dni}`}
            title="Eliminar"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-rose-600 transition-colors hover:border-rose-500 hover:bg-rose-500 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-rose-300"
          >
            <Trash2 size={14} />
            Eliminar
          </button>
        </div>
      </td>
    </tr>
  );
}

type BotonPaginaProps = {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  activa?: boolean;
};

function BotonPagina({ children, onClick, disabled, activa }: BotonPaginaProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-current={activa ? "page" : undefined}
      className={cn(
        "flex h-8 min-w-8 items-center justify-center rounded-md border px-2.5 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        activa
          ? "border-[#004a99] bg-[#004a99] text-white"
          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700",
      )}
    >
      {children}
    </button>
  );
}
