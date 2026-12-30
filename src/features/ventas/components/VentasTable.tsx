"use client";

import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { CheckCircle2, Eye, History, Loader2, Search, SquarePen, UserRoundCog, UsersRound, X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TablePagination } from "@/components/shared/TablePagination";
import { fondoFila, textoSobre } from "@/features/bases/lib/coloresEstado";
import { mensajeError } from "@/features/bases/services/basesService";
import { getInitials } from "@/lib/media";
import { cn } from "@/lib/utils";
import type { Venta } from "@/types/venta.types";
import { ventasService } from "../services/ventasService";
import { VENTAS_REGISTROS_POR_PAGINA } from "../constants/ventas.constants";
import { useSeguimientos } from "../hooks/useSeguimientos";
import type { OpcionColor } from "../services/catalogoColorService";
import { VentaFormularioModal } from "./VentaFormularioModal";
import { BotonComentario } from "./BotonComentario";
import { SelectColor } from "./SelectColor";
import { VentaComentariosModal } from "./VentaComentariosModal";
import { VentaHistorialModal, type CampoHistorial } from "./VentaHistorialModal";
import { VentaReasignarMasivoModal } from "./VentaReasignarMasivoModal";
import { VentaReasignarModal } from "./VentaReasignarModal";

type VentasTableProps = {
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
  onRecargar?: () => void;
  vistaAsesor?: boolean;
  ocultarColumnaAsesor?: boolean;
  enVivo?: EnVivo;
  soloLectura?: boolean;
  accion?: ReactNode;
};

type EnVivo = {
  activo: boolean;
  conectado: boolean;
  pausado: boolean;
  resaltadas: ReadonlySet<number>;
  onCambiar: (activo: boolean) => void;
  onPausar: (pausado: boolean) => void;
};

const HEAD_CLASS = "py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400";

const COLUMNA_ASESOR = "Asesor / agente";

const COLUMNAS = ["ID", "DNI", "Nombre cliente", "Contacto cliente", COLUMNA_ASESOR, "Estado", "Último comentario"];

export function VentasTable({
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
  onRecargar,
  vistaAsesor = false,
  ocultarColumnaAsesor = vistaAsesor,
  enVivo,
  soloLectura = false,
  accion,
}: VentasTableProps) {
  const columnas = ocultarColumnaAsesor ? COLUMNAS.filter((columna) => columna !== COLUMNA_ASESOR) : COLUMNAS;
  const [ventaComentarios, setVentaComentarios] = useState<Venta | null>(null);
  const [ventaReasignar, setVentaReasignar] = useState<Venta | null>(null);
  const [ventaFormulario, setVentaFormulario] = useState<Venta | null>(null);
  const [errorEstado, setErrorEstado] = useState<string | null>(null);
  const [historial, setHistorial] = useState<{ venta: Venta; celda?: CampoHistorial } | null>(null);

  const cambiarEstado = async (venta: Venta, valor: string) => {
    const destino = seguimientos.find((s) => String(s.id) === valor) ?? null;
    const previo = { seguimiento: venta.seguimiento, ultimoComentario: venta.ultimoComentario, totalComentarios: venta.totalComentarios };
    setErrorEstado(null);
    onVentaActualizada(venta.id, {
      seguimiento: destino,
      ultimoComentario: `Estado: ${venta.seguimiento?.nombre ?? "SIN ESTADO"} → ${destino?.nombre ?? "SIN ESTADO"}`,
      totalComentarios: venta.totalComentarios + 1,
    });
    try {
      await ventasService.cambiarSeguimiento(venta.id, destino?.id ?? null);
    } catch (err) {
      onVentaActualizada(venta.id, previo);
      setErrorEstado(mensajeError(err, "No se pudo cambiar el estado."));
    }
  };
  const seguimientos = useSeguimientos();
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  const seleccionable = !vistaAsesor && !soloLectura;
  const [seleccion, setSeleccion] = useState<Map<number, Venta>>(new Map());
  const [reasignandoSeleccion, setReasignandoSeleccion] = useState(false);
  const marcadosEnPagina = ventas.filter((v) => seleccion.has(v.id)).length;
  const todaLaPagina = ventas.length > 0 && marcadosEnPagina === ventas.length;

  const ocupada =
    seleccion.size > 0 ||
    reasignandoSeleccion ||
    [ventaComentarios, ventaReasignar, ventaFormulario, historial].some(Boolean);
  const onPausar = enVivo?.onPausar;

  useEffect(() => {
    onPausar?.(ocupada);
    return () => onPausar?.(false);
  }, [ocupada, onPausar]);

  const cuerpo = useRef<HTMLTableSectionElement>(null);
  const posiciones = useRef(new Map<string, number>());
  const animar = Boolean(enVivo?.activo);

  useLayoutEffect(() => {
    const nuevas = new Map<string, number>();
    cuerpo.current?.querySelectorAll<HTMLTableRowElement>("tr[data-venta]").forEach((fila) => {
      const id = fila.dataset.venta ?? "";
      const antes = posiciones.current.get(id);
      nuevas.set(id, fila.offsetTop);
      if (!animar || antes === undefined || antes === fila.offsetTop) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      fila.animate([{ transform: `translateY(${antes - fila.offsetTop}px)` }, { transform: "translateY(0)" }], {
        duration: 500,
        easing: "ease-out",
      });
    });
    posiciones.current = nuevas;
  }, [ventas, animar]);

  const alternar = (venta: Venta, marcar: boolean) =>
    setSeleccion((previa) => {
      const nueva = new Map(previa);
      if (marcar) nueva.set(venta.id, venta);
      else nueva.delete(venta.id);
      return nueva;
    });

  const alternarPagina = (marcar: boolean) =>
    setSeleccion((previa) => {
      const nueva = new Map(previa);
      ventas.forEach((v) => (marcar ? nueva.set(v.id, v) : nueva.delete(v.id)));
      return nueva;
    });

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
          {enVivo && <BotonEnVivo {...enVivo} />}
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
            aria-label="Buscar en la tabla"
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

      {seleccion.size > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#004a99]/20 bg-[#004a99]/5 px-5 py-2.5 dark:border-blue-300/20 dark:bg-blue-300/10">
          <span className="text-xs font-bold text-[#004a99] dark:text-blue-200">
            <span className="tabular-nums">{seleccion.size.toLocaleString("es-ES")}</span> seleccionado{seleccion.size === 1 ? "" : "s"}
            {seleccion.size > marcadosEnPagina && (
              <span className="font-medium text-slate-500 dark:text-slate-400"> · {marcadosEnPagina} en esta página</span>
            )}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSeleccion(new Map())}
              className="flex h-8 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-[11px] font-black uppercase text-slate-600 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <X size={13} />
              Quitar selección
            </button>
            <button
              type="button"
              onClick={() => setReasignandoSeleccion(true)}
              className="flex h-8 items-center gap-1.5 rounded-full bg-[#004a99] px-3 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd]"
            >
              <UsersRound size={13} />
              Reasignar seleccionados
            </button>
          </div>
        </div>
      )}

      <Table className={cn("text-xs", ocultarColumnaAsesor ? "min-w-[920px]" : "min-w-[1080px]")}>
        <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
          <TableRow className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
            {seleccionable && (
              <TableHead className="w-10 pl-5">
                <Checkbox
                  checked={todaLaPagina ? true : marcadosEnPagina > 0 ? "indeterminate" : false}
                  onCheckedChange={(valor) => alternarPagina(valor === true)}
                  disabled={ventas.length === 0}
                  aria-label="Seleccionar todos los registros de la página"
                />
              </TableHead>
            )}
            {columnas.map((columna, index) => (
              <TableHead key={columna} className={cn(HEAD_CLASS, index === 0 && !seleccionable && "pl-5")}>
                {columna}
              </TableHead>
            ))}
            <TableHead className={cn(HEAD_CLASS, "sticky right-0 z-10 bg-slate-50 pr-5 text-right shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.15)] dark:bg-slate-800")}>
              Acciones
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody ref={cuerpo} className={cn("transition-opacity", cargando && ventas.length > 0 && "opacity-60")}>
          {ventas.length > 0 ? (
            ventas.map((venta) => (
              <VentaRow
                key={venta.id}
                venta={venta}
                seguimientos={seguimientos}
                vistaAsesor={vistaAsesor}
                soloLectura={soloLectura}
                ocultarColumnaAsesor={ocultarColumnaAsesor}
                onCambiarEstado={(valor) => cambiarEstado(venta, valor)}
                onVerComentarios={() => setVentaComentarios(venta)}
                onEditar={() => setVentaFormulario(venta)}
                onReasignar={() => setVentaReasignar(venta)}
                onHistorial={(celda) => setHistorial({ venta, celda })}
                seleccionable={seleccionable}
                seleccionada={seleccion.has(venta.id)}
                onSeleccionar={(marcar) => alternar(venta, marcar)}
                resaltada={enVivo?.resaltadas.has(venta.id) ?? false}
              />
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columnas.length + (seleccionable ? 2 : 1)} className="py-10 text-center text-sm font-medium text-slate-400 dark:text-slate-500">
                {error ?? (cargando ? "Cargando registros…" : "No se encontraron registros con los filtros actuales.")}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <TablePagination
        currentPage={Math.min(pagina, totalPaginas)}
        totalPages={totalPaginas}
        totalItems={total}
        pageSize={porPagina}
        onPageChange={onPagina}
        pageSizeOptions={VENTAS_REGISTROS_POR_PAGINA}
        onPageSizeChange={onPorPagina}
      />

      {reasignandoSeleccion && (
        <VentaReasignarMasivoModal
          ventas={[...seleccion.values()]}
          onClose={() => setReasignandoSeleccion(false)}
          onReasignadas={() => {
            setSeleccion(new Map());
            onRecargar?.();
          }}
        />
      )}

      {ventaReasignar && (
        <VentaReasignarModal venta={ventaReasignar} onClose={() => setVentaReasignar(null)} onReasignada={() => onRecargar?.()} />
      )}

      {ventaFormulario && (
        <VentaFormularioModal
          venta={ventaFormulario}
          soloLectura={soloLectura}
          onClose={() => setVentaFormulario(null)}
          onGuardado={(cambios) => {
            onVentaActualizada(ventaFormulario.id, cambios);
            if (cambios.seguimiento !== undefined && cambios.seguimiento?.id !== ventaFormulario.seguimiento?.id) onRecargar?.();
          }}
          onComentarioAgregado={(texto) => {
            const cambios = { ultimoComentario: texto, totalComentarios: ventaFormulario.totalComentarios + 1 };
            onVentaActualizada(ventaFormulario.id, cambios);
            setVentaFormulario((actual) => (actual ? { ...actual, ...cambios } : actual));
          }}
        />
      )}

      {historial && <VentaHistorialModal {...historial} onClose={() => setHistorial(null)} />}

      {ventaComentarios && (
        <VentaComentariosModal
          venta={ventaComentarios}
          soloLectura={soloLectura}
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

type VentaRowProps = {
  venta: Venta;
  seguimientos: OpcionColor[];
  vistaAsesor: boolean;
  soloLectura: boolean;
  ocultarColumnaAsesor: boolean;
  onCambiarEstado: (valor: string) => void;
  onVerComentarios: () => void;
  onEditar: () => void;
  onReasignar: () => void;
  onHistorial: (celda?: CampoHistorial) => void;
  seleccionable: boolean;
  seleccionada: boolean;
  onSeleccionar: (marcar: boolean) => void;
  resaltada: boolean;
};

function BotonEnVivo({ activo, conectado, pausado, onCambiar }: EnVivo) {
  const texto = !activo ? "En vivo" : !conectado ? "Sin conexión" : pausado ? "En pausa" : "En vivo";

  return (
    <button
      type="button"
      onClick={() => onCambiar(!activo)}
      aria-pressed={activo}
      title={
        !activo
          ? "Ver los cambios al instante: lo último modificado sube arriba"
          : pausado
            ? "Se actualizará al quitar la selección o cerrar la ventana"
            : "Pulsa para volver al orden por fecha de asignación"
      }
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-bold transition-colors",
        activo
          ? "border-[#004a99] bg-[#004a99] text-white hover:bg-[#0061bd]"
          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700",
      )}
    >
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          !activo ? "bg-slate-400" : !conectado ? "bg-red-400" : pausado ? "bg-amber-400" : "animate-pulse bg-emerald-400",
        )}
      />
      {texto}
    </button>
  );
}

function VentaRow({
  venta,
  seguimientos,
  vistaAsesor,
  soloLectura,
  ocultarColumnaAsesor,
  onCambiarEstado,
  onVerComentarios,
  onEditar,
  onReasignar,
  onHistorial,
  seleccionable,
  seleccionada,
  onSeleccionar,
  resaltada,
}: VentaRowProps) {
  const estado = seguimientos.find((s) => s.id === venta.seguimiento?.id) ?? venta.seguimiento;
  const opciones = estado && !seguimientos.some((s) => s.id === estado.id) ? [estado, ...seguimientos] : seguimientos;
  const color = estado?.color;
  const verHistorial = (campo: string, nombre: string) => (
    <button
      type="button"
      onClick={() => onHistorial({ campo, nombre })}
      aria-label={`Historial de ${nombre}`}
      title={`Historial de ${nombre}`}
      className="ml-1.5 inline-flex shrink-0 align-middle text-slate-500 opacity-40 transition-opacity hover:opacity-100 focus-visible:opacity-100 dark:text-slate-300"
    >
      <History size={12} />
    </button>
  );

  return (
    <TableRow
      data-venta={venta.id}
      data-state={seleccionada ? "selected" : undefined}
      className={cn(
        "border-b border-white [--fondo-fila:#ffffff] dark:border-slate-900 dark:[--fondo-fila:#0f172a]",
        seleccionada && "outline-2 -outline-offset-2 outline-[#004a99] dark:outline-blue-300",
        resaltada && !seleccionada && "outline-2 -outline-offset-2 outline-amber-500",
        !color && "bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800",
      )}
      style={color ? { backgroundColor: fondoFila(color) } : undefined}
    >
      {seleccionable && (
        <TableCell className="w-10 pl-5">
          <Checkbox
            checked={seleccionada}
            onCheckedChange={(valor) => onSeleccionar(valor === true)}
            aria-label={`Seleccionar registro #${venta.id}`}
          />
        </TableCell>
      )}
      <TableCell className={cn("py-3.5 font-black text-slate-900 dark:text-white", !seleccionable && "pl-5")}>
        #{venta.id}
        {resaltada && <span className="ml-1.5 inline-block h-2 w-2 animate-ping rounded-full bg-amber-500" aria-label="Actualizada" />}
      </TableCell>
      <TableCell className="font-mono text-[11px] font-medium text-slate-600 dark:text-slate-300">{venta.dni || "—"}{verHistorial("dni", "DNI")}</TableCell>
      <TableCell className="font-black uppercase text-slate-900 dark:text-white">{venta.cliente || "—"}{verHistorial("nombre", "Nombre cliente")}</TableCell>
      <TableCell className="font-mono text-[11px] font-semibold tabular-nums text-slate-700 dark:text-slate-200">{venta.numero}{verHistorial("numero", "Contacto cliente")}</TableCell>
      {!ocultarColumnaAsesor && (
        <TableCell>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#004a99] text-[10px] font-bold text-white">
              {getInitials(venta.asesor)}
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">{venta.asesor}</span>
            <EtiquetaVendedorVodafone id={venta.idAsesor} />
            {verHistorial("asesor", COLUMNA_ASESOR)}
          </div>
        </TableCell>
      )}
      <TableCell>
        {!soloLectura ? (
          <SelectColor
            value={String(estado?.id ?? "")}
            onChange={onCambiarEstado}
            etiqueta={`Estado de ${venta.cliente || venta.dni || venta.id}`}
            color={estado?.color}
            vacio="Sin estado"
            opciones={opciones.map((o) => ({ value: String(o.id), label: o.nombre }))}
            className="w-44"
          />
        ) : estado ? (
          <span
            className="inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide"
            style={{ backgroundColor: estado.color, borderColor: estado.color, color: textoSobre(estado.color) }}
          >
            {estado.nombre}
          </span>
        ) : (
          <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            Sin estado
          </span>
        )}
        {verHistorial("seguimiento", "Estado")}
      </TableCell>
      <TableCell>
        <BotonComentario ultimo={venta.ultimoComentario} total={venta.totalComentarios} onClick={onVerComentarios} />
      </TableCell>
      <TableCell className="sticky right-0 z-10 bg-inherit pr-5 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.15)]">
        <div className="flex justify-end gap-2">
          {!vistaAsesor && !soloLectura && (
            <ActionButton
              label="Reasignar"
              icon={<UserRoundCog className="h-4 w-4" />}
              tono="accion-azul"
              onClick={onReasignar}
            />
          )}
          <ActionButton label="Historial" icon={<History className="h-4 w-4" />} tono="accion-morado" onClick={() => onHistorial()} />
          <ActionButton label={soloLectura ? "Ver" : "Ver / Editar"} icon={soloLectura ? <Eye className="h-4 w-4" /> : <SquarePen className="h-4 w-4" />} tono="accion-ambar" onClick={onEditar} />
        </div>
      </TableCell>
    </TableRow>
  );
}

function ActionButton({
  label,
  icon,
  tono,
  onClick,
}: {
  label: string;
  icon: ReactNode;
  tono: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-9 items-center justify-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-bold transition-colors",
        tono,
      )}
    >
      {icon}
      <span className="hidden 2xl:inline">{label}</span>
    </button>
  );
}
