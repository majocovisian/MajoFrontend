import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import type { Venta, EstadoVentaBackend } from "@/types/comision.types";
import { ESTADO_LABELS } from "@/types/comision.types";
import { VentaDeleteModal } from "./VentaDeleteModal";

interface Props {
  ventas: Venta[];
  showAsesor?: boolean;
  onEdit?: (venta: Venta) => void;
  puedeEditar?: (venta: Venta) => boolean;
  onDelete?: (venta: Venta) => void;
}

const PAGE_SIZE = 10;

type OrdenModificacion = "none" | "asc" | "desc";
const SIN_CAMPANA = "__sin_campana__";

const claveMes = (fecha: string) => {
  const d = new Date(fecha);
  if (isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const mesActual = () => claveMes(new Date().toString());

const etiquetaMes = (clave: string) => {
  const [y, m] = clave.split("-").map(Number);
  const nombre = new Date(y, m - 1, 1).toLocaleDateString("es-PE", {
    month: "long",
  });
  return `${nombre.charAt(0).toUpperCase()}${nombre.slice(1)} ${y}`;
};

const ESTADO_STYLES: Record<EstadoVentaBackend, { bg: string; text: string }> =
  {
    firmado: { bg: "#f59e0b", text: "#ffffff" },
    validado: { bg: "#3b82f6", text: "#ffffff" },
    cierre_completo: { bg: "#22c55e", text: "#ffffff" },
    cancelada: { bg: "#ef4444", text: "#ffffff" },
  };

function EstadoBadge({ estado }: { estado: EstadoVentaBackend }) {
  const style = ESTADO_STYLES[estado];
  return (
    <div
      style={{ backgroundColor: style.bg, color: style.text }}
      className="inline-flex items-center rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider"
    >
      {ESTADO_LABELS[estado]}
    </div>
  );
}

export function ComisionTable({
  ventas: ventasOriginales,
  showAsesor = false,
  onEdit,
  puedeEditar,
  onDelete,
}: Props) {
  const [currentPage, setCurrentPage] = React.useState(1);
  const [ventaAEliminar, setVentaAEliminar] = React.useState<Venta | null>(null);
  const [filtroCampana, setFiltroCampana] = React.useState("all");
  const [filtroEstado, setFiltroEstado] = React.useState("all");
  const [filtroMes, setFiltroMes] = React.useState(mesActual);
  const [ordenModificacion, setOrdenModificacion] =
    React.useState<OrdenModificacion>("none");

  const campanasDisponibles = React.useMemo(
    () =>
      Array.from(
        new Set(
          ventasOriginales
            .map((v) => v.campana?.nombre)
            .filter((n): n is string => Boolean(n)),
        ),
      ).sort((a, b) => a.localeCompare(b, "es")),
    [ventasOriginales],
  );
  const mesesDisponibles = React.useMemo(
    () =>
      Array.from(
        new Set([
          mesActual(),
          ...ventasOriginales.map((v) => claveMes(v.fecha_venta)).filter(Boolean),
        ]),
      )
        .sort()
        .reverse(),
    [ventasOriginales],
  );
  const hayVentasSinCampana = ventasOriginales.some((v) => !v.campana?.nombre);

  const ventas = React.useMemo(() => {
    const lista = ventasOriginales.filter((v) => {
      const nombreCampana = v.campana?.nombre ?? SIN_CAMPANA;
      if (filtroCampana !== "all" && nombreCampana !== filtroCampana)
        return false;
      if (filtroEstado !== "all" && v.estado !== filtroEstado) return false;
      if (filtroMes !== "all" && claveMes(v.fecha_venta) !== filtroMes)
        return false;
      return true;
    });
    if (ordenModificacion === "none") return lista;
    const tiempo = (v: Venta) => new Date(v.actualizado_en).getTime() || 0;
    return [...lista].sort((a, b) =>
      ordenModificacion === "asc" ? tiempo(a) - tiempo(b) : tiempo(b) - tiempo(a),
    );
  }, [ventasOriginales, filtroCampana, filtroEstado, filtroMes, ordenModificacion]);

  const hayFiltros =
    filtroCampana !== "all" ||
    filtroEstado !== "all" ||
    filtroMes !== mesActual() ||
    ordenModificacion !== "none";
  const limpiarFiltros = () => {
    setFiltroCampana("all");
    setFiltroEstado("all");
    setFiltroMes(mesActual());
    setOrdenModificacion("none");
  };

  React.useEffect(() => {
    setCurrentPage(1);
  }, [ventas]);

  const totalPages = Math.max(1, Math.ceil(ventas.length / PAGE_SIZE));

  const paginaActual = Math.min(currentPage, totalPages);

  const ventasPagina = React.useMemo(() => {
    const inicio = (paginaActual - 1) * PAGE_SIZE;
    return ventas.slice(inicio, inicio + PAGE_SIZE);
  }, [ventas, paginaActual]);

  const desde = ventas.length === 0 ? 0 : (paginaActual - 1) * PAGE_SIZE + 1;
  const hasta = Math.min(paginaActual * PAGE_SIZE, ventas.length);

  const formatearFecha = (fecha: string) => {
    if (!fecha) return "—";
    const d = new Date(fecha);
    if (isNaN(d.getTime())) return "—";
    return (
      d.toLocaleDateString("es-PE", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }) +
      " " +
      d.toLocaleTimeString("es-PE", {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  };

  const totalCols = (showAsesor ? 1 : 0) + 5 + (onEdit || onDelete ? 1 : 0) + 1;

  const selectClass =
    "h-9 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";
  const labelClass =
    "text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400";

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-end gap-3 border-b border-slate-100 px-6 py-4 dark:border-slate-800">
        <div className="flex flex-col gap-1">
          <label className={labelClass}>Campaña</label>
          <select
            value={filtroCampana}
            onChange={(e) => setFiltroCampana(e.target.value)}
            className={selectClass}
          >
            <option value="all">Todas</option>
            {campanasDisponibles.map((nombre) => (
              <option key={nombre} value={nombre}>
                {nombre}
              </option>
            ))}
            {hayVentasSinCampana && (
              <option value={SIN_CAMPANA}>Sin campaña</option>
            )}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className={labelClass}>Estado</label>
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className={selectClass}
          >
            <option value="all">Todos</option>
            {(Object.keys(ESTADO_LABELS) as EstadoVentaBackend[]).map((e) => (
              <option key={e} value={e}>
                {ESTADO_LABELS[e]}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className={labelClass}>Mes</label>
          <select
            value={filtroMes}
            onChange={(e) => setFiltroMes(e.target.value)}
            className={selectClass}
          >
            <option value="all">Todos</option>
            {mesesDisponibles.map((m) => (
              <option key={m} value={m}>
                {etiquetaMes(m)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className={labelClass}>F. Modificación</label>
          <select
            value={ordenModificacion}
            onChange={(e) =>
              setOrdenModificacion(e.target.value as OrdenModificacion)
            }
            className={selectClass}
          >
            <option value="none">Sin orden</option>
            <option value="desc">Descendente (más reciente)</option>
            <option value="asc">Ascendente (más antigua)</option>
          </select>
        </div>
        {hayFiltros && (
          <button
            type="button"
            onClick={limpiarFiltros}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <Table className="min-w-275">
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
              {showAsesor && (
                <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Asesor
                </TableHead>
              )}
              <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                DNI Cliente
              </TableHead>
              <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Nombre Cliente
              </TableHead>
              <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Campaña
              </TableHead>
              <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Estado
              </TableHead>
              <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                F. Registro
              </TableHead>
              <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                F. Modificación
              </TableHead>
              {(onEdit || onDelete) && (
                <TableHead className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Acciones
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {ventas.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={totalCols}
                  className="text-center py-10 text-slate-400 dark:text-slate-500 font-medium"
                >
                  {ventasOriginales.length > 0
                    ? "No hay ventas con los filtros actuales"
                    : "No hay ventas registradas"}
                </TableCell>
              </TableRow>
            ) : (
              ventasPagina.map((sale) => (
                <TableRow
                  key={sale.id}
                  className="group border-b border-slate-100 transition-colors hover:bg-[#004a99]/3 dark:border-slate-800 dark:hover:bg-slate-800/50 text-left"
                >
                  {showAsesor && (
                    <TableCell className="px-6 py-4 font-bold text-slate-900 dark:text-white text-sm">
                      {(sale as any).nombre_asesor || "—"}
                    </TableCell>
                  )}
                  <TableCell className="px-6 py-4 font-bold text-slate-900 dark:text-white text-sm">
                    {sale.dni_cliente}
                  </TableCell>
                  <TableCell className="px-6 py-4 text-slate-600 dark:text-slate-300 font-medium text-sm">
                    {sale.nombre_cliente}
                  </TableCell>
                  <TableCell className="px-6 py-4 text-slate-600 dark:text-slate-300 font-medium text-sm">
                    {sale.campana?.nombre || "Sin campaña"}
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <EstadoBadge estado={sale.estado} />
                  </TableCell>
                  <TableCell className="px-6 py-4 text-slate-500 dark:text-slate-400 text-sm font-medium">
                    {formatearFecha(sale.creado_en)}
                  </TableCell>
                  <TableCell className="px-6 py-4 text-slate-500 dark:text-slate-400 text-sm font-medium">
                    {sale.actualizado_en &&
                    sale.actualizado_en !== sale.creado_en
                      ? formatearFecha(sale.actualizado_en)
                      : "—"}
                  </TableCell>
                  {(onEdit || onDelete) && (
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {onEdit && (
                          <button
                            onClick={() => onEdit(sale)}
                            disabled={puedeEditar ? !puedeEditar(sale) : false}
                            title={
                              puedeEditar && !puedeEditar(sale)
                                ? "Solo se puede editar mientras la venta está en Firmado"
                                : "Editar venta"
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-[#004a99] hover:text-white hover:border-[#004a99] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-[#004a99] dark:hover:text-white dark:hover:border-[#004a99] dark:disabled:hover:border-slate-700 dark:disabled:hover:bg-slate-800 dark:disabled:hover:text-slate-300"
                          >
                            <Edit size={16} />
                          </button>
                        )}
                        {onDelete && (
                          <button
                            onClick={() => setVentaAEliminar(sale)}
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-red-500 hover:text-white hover:border-red-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-red-500 dark:hover:text-white dark:hover:border-red-500"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {ventas.length > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 dark:border-slate-800 sm:flex-row">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Mostrando{" "}
            <span className="font-bold text-slate-700 dark:text-slate-200">
              {desde}-{hasta}
            </span>{" "}
            de{" "}
            <span className="font-bold text-slate-700 dark:text-slate-200">
              {ventas.length}
            </span>{" "}
            ventas
          </p>

          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 border-slate-200 dark:border-slate-700 dark:bg-slate-900"
                onClick={() => setCurrentPage(1)}
                disabled={paginaActual === 1}
                title="Primera página"
              >
                <ChevronsLeft size={15} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 border-slate-200 dark:border-slate-700 dark:bg-slate-900"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={paginaActual === 1}
                title="Página anterior"
              >
                <ChevronLeft size={15} />
              </Button>

              <span className="mx-2 whitespace-nowrap text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Página {paginaActual} de {totalPages}
              </span>

              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 border-slate-200 dark:border-slate-700 dark:bg-slate-900"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={paginaActual === totalPages}
                title="Página siguiente"
              >
                <ChevronRight size={15} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 border-slate-200 dark:border-slate-700 dark:bg-slate-900"
                onClick={() => setCurrentPage(totalPages)}
                disabled={paginaActual === totalPages}
                title="Última página"
              >
                <ChevronsRight size={15} />
              </Button>
            </div>
          )}
        </div>
      )}

      <VentaDeleteModal
        isOpen={Boolean(ventaAEliminar)}
        onClose={() => setVentaAEliminar(null)}
        venta={ventaAEliminar}
        onConfirm={() => {
          if (ventaAEliminar) onDelete?.(ventaAEliminar);
          setVentaAEliminar(null);
        }}
      />
    </div>
  );
}
