"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CheckCircle2, Loader2, MessageSquareText, Search, SendHorizontal } from "lucide-react";
import { TablePagination } from "@/components/shared/TablePagination";
import { fondoFila, textoSobre } from "@/features/bases/lib/coloresEstado";
import { formatearFecha } from "@/features/bases/lib/leerExcelBase";
import { basesService, mensajeError } from "@/features/bases/services/basesService";
import type { EstadoBase } from "@/features/bases/types/bases.types";
import { cn } from "@/lib/utils";
import type { Venta } from "@/types/venta.types";
import { CLAVE_CANCELADO, VENTAS_REGISTROS_POR_PAGINA } from "../constants/ventas.constants";
import { ventasService } from "../services/ventasService";
import { VentaComentariosModal } from "./VentaComentariosModal";
import { VentaFormularioModal } from "./VentaFormularioModal";

type VentasBaseTableProps = {
  ventas: Venta[];
  total: number;
  pagina: number;
  porPagina: number;
  busqueda: string;
  cargando: boolean;
  error: string | null;
  onPagina: (pagina: number) => void;
  onPorPagina: (valor: number) => void;
  onBusqueda: (valor: string) => void;
  onVentaActualizada: (id: number, cambios: Partial<Venta>) => void;
  mensajeVacio?: string;
  onRecargar?: () => void;
  editable?: boolean;
  accion?: ReactNode;
};

const COLUMNAS = ["#", "Estado", "Observaciones", "DNI", "Nombre", "Número", "Fibra", "F. Planificación", "Operador", "Asignado"];

const COLOR_FIBRA: Record<string, string> = {
  FTTH: "text-emerald-600 dark:text-emerald-400",
  NEBA: "text-[#0061bd] dark:text-blue-300",
  NEBAL: "text-[#0061bd] dark:text-blue-300",
};

const fechaAsignacion = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Lima",
});

export function VentasBaseTable({
  ventas,
  total,
  pagina,
  porPagina,
  busqueda,
  cargando,
  error,
  onPagina,
  onPorPagina,
  onBusqueda,
  onVentaActualizada,
  mensajeVacio = "Este asesor no tiene clientes asignados.",
  onRecargar,
  editable = false,
  accion,
}: VentasBaseTableProps) {
  const columnas = editable ? [...COLUMNAS, "Acciones"] : COLUMNAS;
  const [ventaEditar, setVentaEditar] = useState<Venta | null>(null);
  const [ventaComentarios, setVentaComentarios] = useState<Venta | null>(null);
  const [estados, setEstados] = useState<EstadoBase[]>([]);
  const [errorEstado, setErrorEstado] = useState<string | null>(null);

  useEffect(() => {
    basesService.getEstados().then(setEstados).catch(() => setEstados([]));
  }, []);

  const cambiarEstado = async (venta: Venta, valor: string) => {
    const destino = estados.find((e) => String(e.id) === valor) ?? null;
    const previo = { estado: venta.estado, ultimoComentario: venta.ultimoComentario, totalComentarios: venta.totalComentarios };
    setErrorEstado(null);
    onVentaActualizada(venta.id, {
      estado: destino ? { id: destino.id, nombre: destino.nombre, color: destino.color } : null,
      ultimoComentario: `Estado: ${venta.estado?.nombre ?? "SIN ESTADO"} → ${destino?.nombre ?? "SIN ESTADO"}`,
      totalComentarios: venta.totalComentarios + 1,
    });
    try {
      await ventasService.editar(venta.id, { id_estado: destino?.id ?? null });
      if (destino?.clave === CLAVE_CANCELADO) onRecargar?.();
    } catch (err) {
      onVentaActualizada(venta.id, previo);
      setErrorEstado(mensajeError(err, "No se pudo cambiar el estado."));
    }
  };

  const estaCancelada = (venta: Venta) => estados.some((e) => e.id === venta.estado?.id && e.clave === CLAVE_CANCELADO);

  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  const desde = (Math.min(pagina, totalPaginas) - 1) * porPagina;
  const celda = "border-r border-slate-100 px-3 py-2.5 last:border-r-0 dark:border-slate-800";

  return (
    <section className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
        <span className="flex items-center gap-2">
          <span
            aria-live="polite"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
          >
            <CheckCircle2 size={14} />
            <span className="tabular-nums">{total.toLocaleString("es-ES")}</span> {total === 1 ? "Registro" : "Registros"}
          </span>
          {cargando && <Loader2 size={14} className="animate-spin text-[#0061bd]" aria-label="Cargando" />}
        </span>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          {accion}
          <div className="relative w-full sm:w-72">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => onBusqueda(e.target.value)}
            placeholder="Buscar en la tabla..."
            aria-label="Buscar en la base"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs font-bold text-slate-900 shadow-sm placeholder:font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          </div>
        </div>
      </div>

      {errorEstado && (
        <div role="alert" className="border-b border-red-200 bg-red-50 px-5 py-2 text-xs font-bold text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {errorEstado}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className={cn("w-full min-w-[1280px] text-xs transition-opacity", cargando && ventas.length > 0 && "opacity-60")}>
          <thead>
            <tr className="bg-[#0a2a8c] text-white">
              {columnas.map((columna, index) => (
                <th
                  key={columna}
                  className={cn(
                    "border-r border-white/10 px-3 py-3 text-left text-[10px] font-black uppercase tracking-wider last:border-r-0",
                    index === 0 && "w-12 text-center",
                    columna === "Acciones" && "text-center",
                  )}
                >
                  {columna}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ventas.length > 0 ? (
              ventas.map((venta, index) => (
                <tr
                  key={venta.id}
                  className={cn(
                    "border-b border-slate-100 transition-colors [--fondo-fila:#ffffff] dark:border-slate-800 dark:[--fondo-fila:#0f172a]",
                    !venta.estado && "hover:bg-slate-50 dark:hover:bg-slate-800/50",
                  )}
                  style={venta.estado ? { backgroundColor: fondoFila(venta.estado.color) } : undefined}
                >
                  <td className={cn(celda, "text-center font-semibold tabular-nums text-slate-400")}>{desde + index + 1}</td>
                  <td className={celda}>
                    <div className="flex items-center gap-2">
                      {editable ? (
                        <select
                          value={venta.estado ? String(venta.estado.id) : ""}
                          onChange={(e) => void cambiarEstado(venta, e.target.value)}
                          aria-label={`Estado de ${venta.cliente || venta.dni || venta.id}`}
                          style={venta.estado ? { backgroundColor: venta.estado.color, borderColor: venta.estado.color, color: textoSobre(venta.estado.color) } : undefined}
                          className={cn(
                            "h-8 w-44 cursor-pointer rounded-md border px-2 text-[10px] font-black uppercase focus:outline-none focus:ring-2 focus:ring-[#0061bd]",
                            !venta.estado && "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
                          )}
                        >
                          <option value="" className="bg-white text-slate-700">
                            Sin estado
                          </option>
                          {venta.estado && !estados.some((e) => e.id === venta.estado?.id) && (
                            <option value={String(venta.estado.id)} className="bg-white text-slate-700">
                              {venta.estado.nombre}
                            </option>
                          )}
                          {estados.map((opcion) => (
                            <option key={opcion.id} value={String(opcion.id)} className="bg-white text-slate-700">
                              {opcion.nombre}
                            </option>
                          ))}
                        </select>
                      ) : venta.estado ? (
                        <span
                          className="inline-flex rounded-md border px-2 py-1 text-[10px] font-black uppercase"
                          style={{ backgroundColor: venta.estado.color, borderColor: venta.estado.color, color: textoSobre(venta.estado.color) }}
                        >
                          {venta.estado.nombre}
                        </span>
                      ) : (
                        <span className="inline-flex rounded-md border border-slate-200 bg-slate-100 px-2 py-1 text-[10px] font-black uppercase text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          Sin estado
                        </span>
                      )}
                      {!venta.enviado && estaCancelada(venta) && (
                        <span role="img" aria-label="No enviado" title="No enviado" className="h-2.5 w-2.5 shrink-0 rounded-full bg-orange-500" />
                      )}
                    </div>
                  </td>
                  <td className={cn(celda, "max-w-56")}>
                    <button
                      type="button"
                      onClick={() => setVentaComentarios(venta)}
                      title={venta.ultimoComentario ?? "Agregar un comentario"}
                      className="flex w-full min-w-0 items-center gap-1.5 rounded-md px-1 py-0.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <MessageSquareText size={13} className="shrink-0 text-[#0061bd] dark:text-blue-300" />
                      <span className={cn("truncate", venta.ultimoComentario ? "font-semibold text-slate-700 dark:text-slate-200" : "italic text-slate-400")}>
                        {venta.ultimoComentario ?? "—"}
                      </span>
                      {venta.totalComentarios > 0 && (
                        <span className="ml-auto shrink-0 rounded-full bg-slate-100 px-1.5 text-[10px] font-black tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {venta.totalComentarios}
                        </span>
                      )}
                    </button>
                  </td>
                  <td className={cn(celda, "font-mono text-[11px] font-semibold text-[#0a2a8c] dark:text-blue-300")}>{venta.dni || "—"}</td>
                  <td className={cn(celda, "max-w-56 truncate font-bold uppercase text-slate-800 dark:text-slate-100")} title={venta.cliente ?? undefined}>
                    {venta.cliente || "—"}
                  </td>
                  <td className={cn(celda, "font-mono text-[11px] font-semibold tabular-nums text-slate-700 dark:text-slate-200")}>{venta.numero}</td>
                  <td className={cn(celda, "font-black", COLOR_FIBRA[venta.fibra ?? ""] ?? "text-slate-600 dark:text-slate-300")}>{venta.fibra || "—"}</td>
                  <td
                    className={cn(
                      celda,
                      "max-w-52 truncate tabular-nums",
                      venta.fechaPlanificacion ? "font-semibold text-slate-600 dark:text-slate-300" : "italic text-amber-700 dark:text-amber-300",
                    )}
                    title={venta.fechaTexto ?? undefined}
                  >
                    {formatearFecha(venta.fechaPlanificacion, venta.fechaTexto ?? "") || "—"}
                  </td>
                  <td className={cn(celda, "font-bold uppercase text-slate-700 dark:text-slate-200")}>{venta.operador || "—"}</td>
                  <td className={cn(celda, "tabular-nums text-slate-500 dark:text-slate-400")}>{fechaAsignacion.format(venta.asignadoEn)}</td>
                  {editable && (
                    <td className={cn(celda, "text-center")}>
                      <button
                        type="button"
                        onClick={() => setVentaEditar(venta)}
                        disabled={venta.enviado || !estaCancelada(venta)}
                        aria-label={`${venta.enviado ? "Enviado" : "Enviar"} registro #${venta.id}`}
                        title={venta.enviado ? "Enviado" : estaCancelada(venta) ? "Enviar" : "Disponible cuando el estado es Cancelado"}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border accion-ambar px-2.5 text-[11px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <SendHorizontal size={14} />
                        {venta.enviado ? "Enviado" : "Enviar"}
                      </button>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columnas.length} className="py-10 text-center text-sm font-medium text-slate-400 dark:text-slate-500">
                  {error ?? (cargando ? "Cargando registros…" : mensajeVacio)}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <TablePagination
        currentPage={Math.min(pagina, totalPaginas)}
        totalPages={totalPaginas}
        totalItems={total}
        pageSize={porPagina}
        onPageChange={onPagina}
        pageSizeOptions={VENTAS_REGISTROS_POR_PAGINA}
        onPageSizeChange={onPorPagina}
      />

      {ventaEditar && (
        <VentaFormularioModal
          venta={ventaEditar}
          modoEnvio
          onClose={() => setVentaEditar(null)}
          onGuardado={() => onRecargar?.()}
          onComentarioAgregado={(texto) => {
            const cambios = { ultimoComentario: texto, totalComentarios: ventaEditar.totalComentarios + 1 };
            onVentaActualizada(ventaEditar.id, cambios);
            setVentaEditar((actual) => (actual ? { ...actual, ...cambios } : actual));
          }}
        />
      )}

      {ventaComentarios && (
        <VentaComentariosModal
          venta={ventaComentarios}
          onClose={() => setVentaComentarios(null)}
          onComentarioAgregado={(texto) => {
            const cambios = { ultimoComentario: texto, totalComentarios: ventaComentarios.totalComentarios + 1 };
            onVentaActualizada(ventaComentarios.id, cambios);
            setVentaComentarios((actual) => (actual ? { ...actual, ...cambios } : actual));
          }}
        />
      )}
    </section>
  );
}
