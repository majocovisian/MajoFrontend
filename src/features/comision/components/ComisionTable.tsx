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

interface Props {
  ventas: Venta[];
  showAsesor?: boolean;
  onEdit?: (venta: Venta) => void;
  onDelete?: (venta: Venta) => void;
}

const PAGE_SIZE = 20;

const ESTADO_STYLES: Record<EstadoVentaBackend, { bg: string; text: string }> =
  {
    firmado: { bg: "#f59e0b", text: "#ffffff" },
    cierre_completo: { bg: "#22c55e", text: "#ffffff" },
    cancelada: { bg: "#ef4444", text: "#ffffff" },
  };

function EstadoBadge({ estado }: { estado: EstadoVentaBackend }) {
  const style = ESTADO_STYLES[estado];
  return (
    <div
      style={{ backgroundColor: style.bg, color: style.text }}
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider"
    >
      {ESTADO_LABELS[estado]}
    </div>
  );
}

export function ComisionTable({
  ventas,
  showAsesor = false,
  onEdit,
  onDelete,
}: Props) {
  const [currentPage, setCurrentPage] = React.useState(1);

  // Si la lista de ventas cambia (por ejemplo, se aplicó un filtro nuevo),
  // volvemos a la primera página para no quedar "varados" en una página vacía.
  React.useEffect(() => {
    setCurrentPage(1);
  }, [ventas]);

  const totalPages = Math.max(1, Math.ceil(ventas.length / PAGE_SIZE));

  // Si por algún motivo la página actual quedó fuera de rango
  // (ej. la lista se redujo), la ajustamos al último valor válido.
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

  const formatearFechaSimple = (fecha: string) => {
    if (!fecha) return "—";
    const d = new Date(fecha);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("es-PE", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  const totalCols = (showAsesor ? 1 : 0) + 5 + (onEdit || onDelete ? 1 : 0) + 2;

  return (
    <div className="w-full">
      <div className="w-full overflow-x-auto">
        <Table className="min-w-275">
          <TableHeader className="bg-[#0061bd]">
            <TableRow className="border-none text-left hover:bg-transparent">
              {showAsesor && (
                <TableHead className="text-xs font-bold text-white uppercase tracking-wider pl-8 py-4">
                  Asesor
                </TableHead>
              )}
              <TableHead className="text-xs font-bold text-white uppercase tracking-wider py-4 pl-8">
                DNI Cliente
              </TableHead>
              <TableHead className="text-xs font-bold text-white uppercase tracking-wider py-4">
                Nombre Cliente
              </TableHead>
              <TableHead className="text-xs font-bold text-white uppercase tracking-wider py-4">
                Campaña
              </TableHead>
              <TableHead className="text-xs font-bold text-white uppercase tracking-wider py-4">
                Estado
              </TableHead>
              <TableHead className="text-xs font-bold text-white uppercase tracking-wider py-4">
                Fecha
              </TableHead>
              <TableHead className="text-xs font-bold text-white uppercase tracking-wider py-4">
                F. Registro
              </TableHead>
              <TableHead className="text-xs font-bold text-white uppercase tracking-wider py-4">
                F. Modificación
              </TableHead>
              {(onEdit || onDelete) && (
                <TableHead className="text-xs font-bold text-white uppercase tracking-wider py-4 text-center">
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
                  className="text-center py-10 text-gray-400 dark:text-slate-500 font-medium"
                >
                  No hay ventas registradas
                </TableCell>
              </TableRow>
            ) : (
              ventasPagina.map((sale) => (
                <TableRow
                  key={sale.id}
                  className="border-b border-gray-50 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors text-left"
                >
                  {showAsesor && (
                    <TableCell className="pl-8 py-4 font-bold text-gray-900 dark:text-white text-sm">
                      {(sale as any).nombre_asesor || "—"}
                    </TableCell>
                  )}
                  <TableCell className="pl-8 py-4 font-bold text-gray-900 dark:text-white text-sm">
                    {sale.dni_cliente}
                  </TableCell>
                  <TableCell className="py-4 text-gray-600 dark:text-slate-300 font-medium text-sm">
                    {sale.nombre_cliente}
                  </TableCell>
                  <TableCell className="py-4 text-gray-600 dark:text-slate-300 font-medium text-sm">
                    {sale.campana?.nombre || "Sin campaña"}
                  </TableCell>
                  <TableCell className="py-4">
                    <EstadoBadge estado={sale.estado} />
                  </TableCell>
                  <TableCell className="py-4 text-gray-500 dark:text-slate-400 text-sm font-medium">
                    {formatearFechaSimple(sale.fecha_venta)}
                  </TableCell>
                  <TableCell className="py-4 text-gray-500 dark:text-slate-400 text-sm font-medium">
                    {formatearFecha(sale.creado_en)}
                  </TableCell>
                  <TableCell className="py-4 text-gray-500 dark:text-slate-400 text-sm font-medium">
                    {sale.actualizado_en &&
                    sale.actualizado_en !== sale.creado_en
                      ? formatearFecha(sale.actualizado_en)
                      : "—"}
                  </TableCell>
                  {(onEdit || onDelete) && (
                    <TableCell className="py-4">
                      <div className="flex items-center justify-center gap-1">
                        {onEdit && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onEdit(sale)}
                            className="h-8 w-8 text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700"
                          >
                            <Edit size={16} />
                          </Button>
                        )}
                        {onDelete && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `¿Está seguro de eliminar la venta de ${sale.nombre_cliente}? Esta acción no se puede deshacer.`,
                                )
                              ) {
                                onDelete(sale);
                              }
                            }}
                            className="h-8 w-8 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                          >
                            <Trash2 size={16} />
                          </Button>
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
        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-4 py-3 dark:border-slate-800 sm:flex-row">
          <p className="text-xs font-medium text-gray-500 dark:text-slate-400">
            Mostrando{" "}
            <span className="font-bold text-gray-700 dark:text-slate-200">
              {desde}-{hasta}
            </span>{" "}
            de{" "}
            <span className="font-bold text-gray-700 dark:text-slate-200">
              {ventas.length}
            </span>{" "}
            ventas
          </p>

          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setCurrentPage(1)}
                disabled={paginaActual === 1}
                title="Primera página"
              >
                <ChevronsLeft size={15} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={paginaActual === 1}
                title="Página anterior"
              >
                <ChevronLeft size={15} />
              </Button>

              <span className="mx-2 whitespace-nowrap text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400">
                Página {paginaActual} de {totalPages}
              </span>

              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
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
                className="h-8 w-8"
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
    </div>
  );
}
