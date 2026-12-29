"use client";

import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import { useEffect, useMemo, useState } from "react";
import { Database, LayoutGrid, Loader2, Search, Users, UsersRound } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TablePagination } from "@/components/shared/TablePagination";
import { getInitials } from "@/lib/media";
import { cn } from "@/lib/utils";
import { CargoAsesor } from "@/features/bases/components/AsesorSelect";
import type { VentaAsesor } from "@/types/venta.types";
import { VENTAS_REGISTROS_POR_PAGINA } from "../constants/ventas.constants";
import { ventasService } from "../services/ventasService";
import { VentasAsesorDetalle, type VistaAsesor } from "./VentasAsesorDetalle";


type FiltroEstado = "activos" | "inactivos" | "todos";

const FILTROS_ESTADO: { value: FiltroEstado; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "activos", label: "Activos" },
  { value: "inactivos", label: "Inactivos" },
];

const HEAD_CLASS = "py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400";

export function VentasAsesores() {
  const [asesores, setAsesores] = useState<VentaAsesor[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>("activos");
  const [currentPage, setCurrentPage] = useState(1);
  const [porPagina, setPorPagina] = useState(VENTAS_REGISTROS_POR_PAGINA[0]);
  const [seleccion, setSeleccion] = useState<{ asesor: VentaAsesor; vista: VistaAsesor } | null>(null);

  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vigente = true;
    ventasService
      .resumenAsesores()
      .then((lista) => vigente && setAsesores(lista))
      .catch(() => vigente && setError("No se pudo cargar la lista de asesores."))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [version]);

  const porEstado = useMemo(
    () =>
      filtroEstado === "todos" ? asesores : asesores.filter((a) => (filtroEstado === "activos" ? a.activo : !a.activo)),
    [asesores, filtroEstado],
  );

  const conteo = useMemo(
    () => ({
      todos: asesores.length,
      activos: asesores.filter((a) => a.activo).length,
      inactivos: asesores.filter((a) => !a.activo).length,
    }),
    [asesores],
  );

  const filtrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    if (!termino) return porEstado;
    const palabras = termino.split(/\s+/).filter(Boolean);
    return porEstado.filter((asesor) => {
      const texto = [asesor.nombre, asesor.cargo ?? "", asesor.activo ? "activo" : "inactivo", asesor.totalClientes]
        .join(" ")
        .toLowerCase();
      return palabras.every((palabra) => texto.includes(palabra));
    });
  }, [porEstado, busqueda]);

  const totalPages = Math.max(1, Math.ceil(filtrados.length / porPagina));
  const pagina = filtrados.slice((currentPage - 1) * porPagina, currentPage * porPagina);

  const cambiarBusqueda = (value: string) => {
    setBusqueda(value);
    setCurrentPage(1);
  };

  if (seleccion) {
    return (
      <VentasAsesorDetalle
        asesor={seleccion.asesor}
        vista={seleccion.vista}
        onCambiarVista={(vista) => setSeleccion({ ...seleccion, vista })}
        onVolver={() => {
          setSeleccion(null);
          setVersion((v) => v + 1);
        }}
      />
    );
  }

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
                {porEstado.length}
              </span>
              {cargando && <Loader2 size={14} className="animate-spin text-[#0061bd]" aria-label="Cargando" />}
            </div>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
              Gestión de cartera, asignación de bases de datos y clientes por asesor
            </p>
          </div>
        </div>
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center md:w-auto">
        <div role="radiogroup" aria-label="Estado del asesor" className="flex shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
          {FILTROS_ESTADO.map((opcion) => (
            <button
              key={opcion.value}
              type="button"
              role="radio"
              aria-checked={filtroEstado === opcion.value}
              onClick={() => {
                setFiltroEstado(opcion.value);
                setCurrentPage(1);
              }}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-lg px-3 text-[11px] font-black uppercase transition-colors",
                filtroEstado === opcion.value
                  ? "bg-[#004a99] text-white shadow-sm"
                  : "text-slate-500 hover:text-[#004a99] dark:text-slate-400 dark:hover:text-white",
              )}
            >
              {opcion.label}
              <span
                className={cn(
                  "rounded-full px-1.5 text-[10px] tabular-nums",
                  filtroEstado === opcion.value ? "bg-white/20" : "bg-slate-200 dark:bg-slate-700",
                )}
              >
                {conteo[opcion.value]}
              </span>
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => cambiarBusqueda(e.target.value)}
            placeholder="Buscar asesor, cargo..."
            aria-label="Buscar asesor"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs font-bold text-slate-900 shadow-sm placeholder:font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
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
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-sm font-black uppercase text-slate-900 dark:text-white">{asesor.nombre}</span>
                      <span className="flex items-center gap-1">
                        {asesor.cargo && <CargoAsesor cargo={asesor.cargo} />}
                        <EtiquetaVendedorVodafone id={asesor.id} />
                        {!asesor.activo && (
                          <span className="rounded bg-rose-50 px-1.5 py-px text-[9px] font-black uppercase text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                            Inactivo
                          </span>
                        )}
                      </span>
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-black tabular-nums",
                      asesor.totalClientes > 0
                        ? "border-[#004a99]/20 bg-[#004a99]/10 text-[#004a99] dark:border-blue-300/20 dark:bg-blue-300/10 dark:text-blue-200"
                        : "border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500",
                    )}
                  >
                    <Users size={12} />
                    {asesor.totalClientes}
                  </span>
                </TableCell>
                <TableCell className="pr-5">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setSeleccion({ asesor, vista: "tabla" })}
                      className="flex h-8 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-[10px] font-black uppercase text-slate-600 shadow-sm transition-colors hover:border-[#004a99]/30 hover:text-[#004a99] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white"
                    >
                      <LayoutGrid size={13} />
                      Tabla
                    </button>
                    <button
                      type="button"
                      onClick={() => setSeleccion({ asesor, vista: "base" })}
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
                {error ??
                  (cargando
                    ? "Cargando asesores…"
                    : asesores.length === 0
                      ? "No hay asesores registrados."
                      : porEstado.length === 0
                        ? `No hay asesores ${filtroEstado === "activos" ? "activos" : "inactivos"}.`
                        : "No se encontraron asesores con ese nombre.")}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filtrados.length}
        pageSize={porPagina}
        onPageChange={setCurrentPage}
        pageSizeOptions={VENTAS_REGISTROS_POR_PAGINA}
        onPageSizeChange={(valor) => {
          setPorPagina(valor);
          setCurrentPage(1);
        }}
      />
    </section>
  );
}
