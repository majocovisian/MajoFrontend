"use client";

import { useMemo, useState, type ReactNode } from "react";
import { MessageSquareText, Search, SquarePen, Trash2, UserRoundCog } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TablePagination } from "@/components/shared/TablePagination";
import { getInitials } from "@/lib/media";
import { cn } from "@/lib/utils";
import type { Venta } from "@/types/venta.types";
import {
  VENTAS_ESTADO_ESTILOS,
  VENTAS_ESTADOS_BASE,
  VENTAS_REGISTROS_POR_PAGINA,
} from "../constants/ventas.constants";
import { VentaComentariosModal } from "./VentaComentariosModal";

type VentasTableProps = {
  ventas: Venta[];
  vistaAsesor?: boolean;
};

const HEAD_CLASS = "py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400";

const COLUMNA_ASESOR = "Asesor / agente";

const COLUMNAS = ["ID", "DNI", "Nombre cliente", COLUMNA_ASESOR, "Contacto asesor", "Estado", "Último comentario"];

function getEstado(value: Venta["estado"]) {
  const estado = VENTAS_ESTADOS_BASE.find((item) => item.value === value);
  return {
    label: estado?.label ?? "Sin estado",
    estilos: VENTAS_ESTADO_ESTILOS[estado?.color ?? "neutro"],
  };
}

export function VentasTable({ ventas, vistaAsesor = false }: VentasTableProps) {
  const columnas = vistaAsesor ? COLUMNAS.filter((columna) => columna !== COLUMNA_ASESOR) : COLUMNAS;
  const [pageSize, setPageSize] = useState(VENTAS_REGISTROS_POR_PAGINA[0]);
  const [currentPage, setCurrentPage] = useState(1);
  const [busqueda, setBusqueda] = useState("");
  const [ventaComentarios, setVentaComentarios] = useState<Venta | null>(null);

  const filtradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    if (!termino) return ventas;
    return ventas.filter((venta) =>
      [venta.id, venta.dni, venta.cliente, venta.asesor, venta.ultimoComentario].some((campo) =>
        String(campo).toLowerCase().includes(termino),
      ),
    );
  }, [ventas, busqueda]);

  const totalPages = Math.max(1, Math.ceil(filtradas.length / pageSize));
  const pagina = filtradas.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const cambiarPageSize = (value: number) => {
    setPageSize(value);
    setCurrentPage(1);
  };

  const cambiarBusqueda = (value: string) => {
    setBusqueda(value);
    setCurrentPage(1);
  };

  return (
    <section className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
        <label className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
          Mostrar
          <select
            value={pageSize}
            onChange={(e) => cambiarPageSize(Number(e.target.value))}
            className="h-9 cursor-pointer rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            {VENTAS_REGISTROS_POR_PAGINA.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          registros
        </label>
        <div className="relative w-full sm:w-72">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => cambiarBusqueda(e.target.value)}
            placeholder="Buscar en la tabla..."
            aria-label="Buscar en la tabla"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs font-bold text-slate-900 shadow-sm placeholder:font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
      </div>

      <Table className={cn("text-xs", vistaAsesor ? "min-w-[920px]" : "min-w-[1080px]")}>
        <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
          <TableRow className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
            {columnas.map((columna, index) => (
              <TableHead key={columna} className={cn(HEAD_CLASS, index === 0 && "pl-5")}>
                {columna}
              </TableHead>
            ))}
            <TableHead className={cn(HEAD_CLASS, "sticky right-0 z-10 bg-slate-50 pr-5 text-right shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.15)] dark:bg-slate-800")}>
              Acciones
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pagina.length > 0 ? (
            pagina.map((venta) => (
              <VentaRow
                key={venta.id}
                venta={venta}
                vistaAsesor={vistaAsesor}
                onVerComentarios={() => setVentaComentarios(venta)}
              />
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columnas.length + 1} className="py-10 text-center text-sm font-medium text-slate-400 dark:text-slate-500">
                No se encontraron ventas con los filtros actuales.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filtradas.length}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      />

      {ventaComentarios && (
        <VentaComentariosModal venta={ventaComentarios} onClose={() => setVentaComentarios(null)} />
      )}
    </section>
  );
}

type VentaRowProps = {
  venta: Venta;
  vistaAsesor: boolean;
  onVerComentarios: () => void;
};

function VentaRow({ venta, vistaAsesor, onVerComentarios }: VentaRowProps) {
  const { label, estilos } = getEstado(venta.estado);

  return (
    <TableRow className={cn("border-b border-white dark:border-slate-900", estilos.row)}>
      <TableCell className="py-3.5 pl-5 font-black text-slate-900 dark:text-white">#{venta.id}</TableCell>
      <TableCell className="font-mono text-[11px] font-medium text-slate-600 dark:text-slate-300">{venta.dni}</TableCell>
      <TableCell className="font-black uppercase text-slate-900 dark:text-white">{venta.cliente}</TableCell>
      {!vistaAsesor && (
        <TableCell>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#004a99] text-[10px] font-bold text-white">
              {getInitials(venta.asesor)}
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">{venta.asesor}</span>
          </div>
        </TableCell>
      )}
      <TableCell className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{venta.telefonoAsesor}</TableCell>
      <TableCell>
        <span className={cn("inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide", estilos.badge)}>
          {label}
        </span>
      </TableCell>
      <TableCell>
        <button
          type="button"
          onClick={onVerComentarios}
          title={venta.ultimoComentario}
          className="group/comentario flex max-w-56 items-center gap-2 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-white/70 xl:max-w-72 2xl:max-w-md dark:hover:bg-slate-800/60"
        >
          <MessageSquareText size={14} className="shrink-0 text-[#0061bd] dark:text-blue-300" />
          <span className="truncate font-semibold uppercase text-slate-700 group-hover/comentario:text-[#004a99] dark:text-slate-200 dark:group-hover/comentario:text-white">
            {venta.ultimoComentario}
          </span>
          {venta.totalComentarios > 0 && (
            <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white px-1.5 text-[10px] font-black tabular-nums text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {venta.totalComentarios}
            </span>
          )}
        </button>
      </TableCell>
      <TableCell className="sticky right-0 z-10 bg-inherit pr-5 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.15)]">
        <div className="flex justify-end gap-2">
          {!vistaAsesor && (
            <ActionButton label="Reasignar" icon={<UserRoundCog className="h-4 w-4" />} hoverClasses="hover:border-[#004a99] hover:bg-[#004a99]" />
          )}
          <ActionButton label="Ver / Editar" icon={<SquarePen className="h-4 w-4" />} hoverClasses="hover:border-amber-500 hover:bg-amber-500" />
          {!vistaAsesor && (
            <ActionButton label="Eliminar" icon={<Trash2 className="h-4 w-4" />} hoverClasses="hover:border-red-500 hover:bg-red-500" />
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}

function ActionButton({ label, icon, hoverClasses }: { label: string; icon: ReactNode; hoverClasses: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "flex h-9 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-slate-600 transition-colors hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white",
        hoverClasses,
      )}
    >
      {icon}
      <span className="hidden 2xl:inline">{label}</span>
    </button>
  );
}
