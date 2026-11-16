"use client";

import { useMemo, useState } from "react";
import { Database, LayoutGrid, Search, Users, UsersRound } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TablePagination } from "@/components/shared/TablePagination";
import { getInitials } from "@/lib/media";
import { cn } from "@/lib/utils";
import type { VentaAsesor } from "@/types/venta.types";

type VentasAsesoresProps = {
  asesores: VentaAsesor[];
};

const PAGE_SIZE = 5;

const HEAD_CLASS = "py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400";

export function VentasAsesores({ asesores }: VentasAsesoresProps) {
  const [busqueda, setBusqueda] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const filtrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    if (!termino) return asesores;
    return asesores.filter((asesor) => asesor.nombre.toLowerCase().includes(termino));
  }, [asesores, busqueda]);

  const totalPages = Math.max(1, Math.ceil(filtrados.length / PAGE_SIZE));
  const pagina = filtrados.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const cambiarBusqueda = (value: string) => {
    setBusqueda(value);
    setCurrentPage(1);
  };

  return (
    <section className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <header className="flex flex-col gap-4 border-b border-slate-200 px-5 py-5 md:flex-row md:items-center md:justify-between dark:border-slate-800">
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#004a99]/10 text-[#004a99] dark:bg-blue-300/10 dark:text-blue-200">
            <UsersRound size={20} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
              Cartera comercial
            </p>
            <div className="mt-1 flex items-center gap-2">
              <h2 className="text-xl font-black uppercase leading-none tracking-tight text-slate-900 dark:text-white">
                Asesores
              </h2>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-black tabular-nums text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {asesores.length}
              </span>
            </div>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
              Gestión de cartera, asignación de bases de datos y clientes por asesor
            </p>
          </div>
        </div>
        <div className="relative w-full md:w-72">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => cambiarBusqueda(e.target.value)}
            placeholder="Buscar asesor..."
            aria-label="Buscar asesor"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs font-bold text-slate-900 shadow-sm placeholder:font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
      </header>

      <Table className="min-w-[640px]">
        <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
          <TableRow className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
            <TableHead className={cn(HEAD_CLASS, "pl-5")}>Nombre</TableHead>
            <TableHead className={cn(HEAD_CLASS, "text-center")}>Cantidad de clientes</TableHead>
            <TableHead className={cn(HEAD_CLASS, "pr-5 text-right")}>Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pagina.length > 0 ? (
            pagina.map((asesor) => (
              <TableRow key={asesor.id} className="border-b border-slate-100 hover:bg-[#004a99]/3 dark:border-slate-800 dark:hover:bg-slate-800/50">
                <TableCell className="py-3.5 pl-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#004a99] text-[11px] font-bold text-white">
                      {getInitials(asesor.nombre)}
                    </span>
                    <span className="text-sm font-black uppercase text-slate-900 dark:text-white">{asesor.nombre}</span>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#004a99]/20 bg-[#004a99]/10 px-3 py-1 text-xs font-black tabular-nums text-[#004a99] dark:border-blue-300/20 dark:bg-blue-300/10 dark:text-blue-200">
                    <Users size={12} />
                    {asesor.totalClientes}
                  </span>
                </TableCell>
                <TableCell className="pr-5">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      className="flex h-8 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-[10px] font-black uppercase text-slate-600 shadow-sm transition-colors hover:border-[#004a99]/30 hover:text-[#004a99] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white"
                    >
                      <LayoutGrid size={13} />
                      Tabla
                    </button>
                    <button
                      type="button"
                      className="flex h-8 items-center gap-1.5 rounded-full bg-[#004a99] px-3 text-[10px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd]"
                    >
                      <Database size={13} />
                      Base
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={3} className="py-10 text-center text-sm font-medium text-slate-400 dark:text-slate-500">
                No se encontraron asesores con ese nombre.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filtrados.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />
    </section>
  );
}
