import { useEffect, useState } from "react";
import { Download, Eye, FileText, Replace, Trash2, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAvatarUrl, getInitials } from "@/lib/media";
import type { Factura } from "@/types/factura.types";
import { TablePagination } from "@/components/shared/TablePagination";
import { FacturaDetalleModal } from "./FacturaDetalleModal";
import { descargarFactura } from "@/features/facturas/services/facturasService";

const PAGE_SIZE = 10;

interface Props {
  facturas: Factura[];
  onUpload: (clave: string) => void;
  onDelete: (clave: string) => void;
}

export function FacturasList({ facturas, onUpload, onDelete }: Props) {
  const [currentPage, setCurrentPage] = useState(1);
  const [facturaVista, setFacturaVista] = useState<Factura | null>(null);
  const totalPages = Math.max(1, Math.ceil(facturas.length / PAGE_SIZE));
  const pageFacturas = facturas.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [facturas]);

  const descargarIndividual = (factura: Factura) => {
    if (!factura.fileUrl) {
      alert("No hay factura disponible.");
      return;
    }
    void descargarFactura(factura);
  };

  const verFactura = (factura: Factura) => {
    if (!factura.fileUrl) {
      alert("Todavía no hay factura subida para este trabajador.");
      return;
    }
    setFacturaVista(factura);
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5 dark:border-slate-800">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd] dark:text-[#5C9DFF]">
            Documentos de pago
          </p>
          <h2 className="mt-1 text-xl font-black uppercase text-slate-900 dark:text-white">
            Facturas por trabajador
          </h2>
          <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
            El admin carga, reemplaza y controla las facturas enviadas a cada
            trabajador.
          </p>
        </div>
        <Badge className="rounded-full bg-[#004a99]/10 px-3 py-1 font-black text-[#004a99] hover:bg-[#004a99]/10 dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]">
          {facturas.length} registros
        </Badge>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
              <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Trabajador
              </TableHead>
              <TableHead className="text-center text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Estado
              </TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Factura
              </TableHead>
              <TableHead className="text-right text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Acciones
              </TableHead>
              <TableHead className="pr-6 text-right text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Carga admin
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageFacturas.map((item) => (
              <TableRow
                key={item.clave}
                className="group border-b border-slate-100 transition-colors hover:bg-[#004a99]/[0.03] dark:border-slate-800 dark:hover:bg-slate-800/50"
              >
                <TableCell className="px-6 py-4">
                  <div className="flex min-w-[260px] items-start gap-3">
                    <Avatar className="h-10 w-10 shrink-0 border border-slate-200 bg-slate-100 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                      {item.photo ? (
                        <AvatarImage src={getAvatarUrl(item.photo) ?? undefined} alt={item.empleado} className="object-cover" />
                      ) : null}
                      <AvatarFallback className="bg-[#004a99] text-[10px] font-black text-white">
                        {getInitials(item.empleado)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-black uppercase text-slate-900 dark:text-white">
                        {item.empleado}
                      </p>
                      <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                        {item.rol} · RUC {item.ruc}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  {getEstadoBadge(item.estado)}
                </TableCell>
                <TableCell>
                  {item.fileName ? (
                    <div className="min-w-0 max-w-[220px] sm:max-w-[300px]">
                      <p className="flex items-center gap-2 text-xs font-black text-slate-800 dark:text-slate-200" title={item.fileName}>
                        <FileText className="h-4 w-4 shrink-0 text-[#004a99] dark:text-[#5C9DFF]" />
                        <span className="truncate">{item.fileName.length > 40 ? `${item.fileName.slice(0, 40)}...` : item.fileName}</span>
                      </p>
                      <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        {item.periodo} · {item.fileSize ?? "Archivo"}
                      </p>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-slate-400">
                      Sin factura cargada
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => verFactura(item)}
                      disabled={!item.fileUrl}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 ${!item.fileUrl ? "cursor-not-allowed opacity-40" : "hover:bg-[#004a99] hover:text-white hover:border-[#004a99] dark:hover:bg-[#004a99] dark:hover:text-white dark:hover:border-[#004a99]"}`}
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      onClick={() => descargarIndividual(item)}
                      disabled={!item.fileUrl}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 ${!item.fileUrl ? "cursor-not-allowed opacity-40" : "hover:bg-emerald-600 hover:text-white hover:border-emerald-600 dark:hover:bg-emerald-600 dark:hover:text-white dark:hover:border-emerald-600"}`}
                    >
                      <Download size={16} />
                    </button>
                    <button
                      onClick={() => onDelete(item.clave)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-red-500 hover:text-white hover:border-red-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-red-500 dark:hover:text-white dark:hover:border-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </TableCell>
                <TableCell className="pr-6 text-right">
                  <Button
                    onClick={() => onUpload(item.clave)}
                    className={`h-9 rounded-full px-4 text-[10px] font-black uppercase shadow-sm ${
                      item.fileUrl
                        ? "bg-slate-900 text-white hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
                        : "bg-[#004a99] text-white hover:bg-[#0061bd]"
                    }`}
                  >
                    {item.fileUrl ? (
                      <Replace className="mr-2 h-3.5 w-3.5" />
                    ) : (
                      <Upload className="mr-2 h-3.5 w-3.5" />
                    )}
                    {item.fileUrl ? "Reemplazar" : "Subir"}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {facturas.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-40 text-center text-xs font-black uppercase tracking-[0.2em] text-slate-300 dark:text-slate-600"
                >
                  No hay facturas con los filtros actuales
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={facturas.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />

      <FacturaDetalleModal
        factura={facturaVista}
        onOpenChange={(open) => {
          if (!open) setFacturaVista(null);
        }}
      />
    </div>
  );
}

const ESTADO_STYLES: Record<Factura["estado"], { bg: string; text: string }> = {
  Subida: { bg: "#22c55e", text: "#ffffff" },
  Reemplazada: { bg: "#3b82f6", text: "#ffffff" },
  Pendiente: { bg: "#f59e0b", text: "#ffffff" },
};

function getEstadoBadge(estado: Factura["estado"]) {
  const style = ESTADO_STYLES[estado];
  return (
    <div
      style={{ backgroundColor: style.bg, color: style.text }}
      className="inline-flex items-center rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider"
    >
      {estado}
    </div>
  );
}