import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import type { Venta } from "@/types/comision.types";
import { ESTADO_LABELS, ESTADO_COLORS } from "@/types/comision.types";

interface Props {
  ventas: Venta[];
  showAsesor?: boolean;
  onEdit?: (venta: Venta) => void;
  onDelete?: (venta: Venta) => void;
}

// Tabla que muestra las ventas con badges de estado coloreados.
// Incluye columnas de fecha de registro y fecha de modificación.
export function ComisionTable({
  ventas,
  showAsesor = false,
  onEdit,
  onDelete,
}: Props) {
  // Formatea la fecha a formato legible peruano (DD/MM/YYYY HH:mm).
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

  // Formatea solo la fecha sin hora para la columna principal.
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

  // Calcula el número total de columnas para el colspan del mensaje vacío.
  const totalCols = (showAsesor ? 1 : 0) + 5 + (onEdit ? 1 : 0) + (onDelete ? 1 : 0) + 2;

  return (
    <div className="p-0 overflow-x-auto">
      <Table>
        <TableHeader className="bg-gray-50/50">
          <TableRow className="border-none text-left">
            {showAsesor && (
              <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider pl-8 py-4">
                Asesor
              </TableHead>
            )}
            <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4 pl-8">
              DNI Cliente
            </TableHead>
            <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">
              Nombre Cliente
            </TableHead>
            <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">
              Campaña
            </TableHead>
            <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">
              Estado
            </TableHead>
            <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">
              Fecha
            </TableHead>
            {/* Columna de fecha de registro */}
            <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">
              F. Registro
            </TableHead>
            {/* Columna de fecha de modificación */}
            <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">
              F. Modificación
            </TableHead>
            {onEdit && (
              <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4 text-center">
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
                className="text-center py-10 text-gray-400 font-medium"
              >
                No hay ventas registradas
              </TableCell>
            </TableRow>
          ) : (
            ventas.map((sale) => (
              <TableRow
                key={sale.id}
                className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors text-left"
              >
                {showAsesor && (
                  <TableCell className="pl-8 py-4 font-bold text-gray-900 text-sm">
                    {(sale as any).nombre_asesor || "—"}
                  </TableCell>
                )}
                <TableCell className="pl-8 py-4 font-bold text-gray-900 text-sm">
                  {sale.dni_cliente}
                </TableCell>
                <TableCell className="py-4 text-gray-600 font-medium text-sm">
                  {sale.nombre_cliente}
                </TableCell>
                <TableCell className="py-4 text-gray-600 font-medium text-sm">
                  {sale.campana?.nombre || "Sin campaña"}
                </TableCell>
                <TableCell className="py-4">
                  <Badge
                    className={`font-bold border-none shadow-none text-[9px] px-2 py-0.5 tracking-wider ${ESTADO_COLORS[sale.estado]}`}
                  >
                    {ESTADO_LABELS[sale.estado]}
                  </Badge>
                </TableCell>
                <TableCell className="py-4 text-gray-500 text-sm font-medium">
                  {formatearFechaSimple(sale.fecha_venta)}
                </TableCell>
                {/* Fecha de registro con hora */}
                <TableCell className="py-4 text-gray-500 text-sm font-medium">
                  {formatearFecha(sale.creado_en)}
                </TableCell>
                {/* Fecha de modificación con hora, o guion si no se ha modificado */}
                <TableCell className="py-4 text-gray-500 text-sm font-medium">
                  {sale.actualizado_en && sale.actualizado_en !== sale.creado_en
                    ? formatearFecha(sale.actualizado_en)
                    : "—"}
                </TableCell>
                {onEdit && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(sale)}
                    className="h-8 w-8 text-gray-500 hover:bg-gray-100"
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
                    className="h-8 w-8 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </Button>
                )}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
