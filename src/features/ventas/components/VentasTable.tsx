"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Ban, CheckCircle2, ChevronLeft, Eye, Loader2, Search, SquarePen, Trash2, UserRoundCog, UsersRound, X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TablePagination } from "@/components/shared/TablePagination";
import { fondoFila, textoSobre } from "@/features/bases/lib/coloresEstado";
import { basesService, mensajeError } from "@/features/bases/services/basesService";
import type { EstadoBase } from "@/features/bases/types/bases.types";
import { getInitials } from "@/lib/media";
import { cn } from "@/lib/utils";
import type { Venta } from "@/types/venta.types";
import { ventasService } from "../services/ventasService";
import { CLAVE_CANCELADO, VENTAS_REGISTROS_POR_PAGINA } from "../constants/ventas.constants";
import { VentaFormularioModal } from "./VentaFormularioModal";
import { BotonComentario } from "./BotonComentario";
import { VentaComentariosModal } from "./VentaComentariosModal";
import { VentaEliminarModal } from "./VentaEliminarModal";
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
  puedeEliminar?: boolean;
  vistaAsesor?: boolean;
  ocultarColumnaAsesor?: boolean;
  enVivo?: EnVivo;
  canceladas?: Canceladas;
  soloLectura?: boolean;
};

type Canceladas = {
  activo: boolean;
  onCambiar: (activo: boolean) => void;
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
  puedeEliminar = true,
  vistaAsesor = false,
  ocultarColumnaAsesor = vistaAsesor,
  enVivo,
  canceladas,
  soloLectura: sinPermiso = false,
}: VentasTableProps) {
  const soloLectura = sinPermiso || (canceladas?.activo ?? false);
  const columnas = ocultarColumnaAsesor ? COLUMNAS.filter((columna) => columna !== COLUMNA_ASESOR) : COLUMNAS;
  const [ventaComentarios, setVentaComentarios] = useState<Venta | null>(null);
  const [ventaReasignar, setVentaReasignar] = useState<Venta | null>(null);
  const [ventaEliminar, setVentaEliminar] = useState<Venta | null>(null);
  const [ventaFormulario, setVentaFormulario] = useState<Venta | null>(null);
  const [estados, setEstados] = useState<EstadoBase[]>([]);
  const [errorEstado, setErrorEstado] = useState<string | null>(null);

  useEffect(() => {
    if (!vistaAsesor) return;
    basesService.getEstados().then(setEstados).catch(() => setEstados([]));
  }, [vistaAsesor]);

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
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  const seleccionable = !vistaAsesor && !soloLectura;
  const [seleccion, setSeleccion] = useState<Map<number, Venta>>(new Map());
  const [reasignandoSeleccion, setReasignandoSeleccion] = useState(false);
  const marcadosEnPagina = ventas.filter((v) => seleccion.has(v.id)).length;
  const todaLaPagina = ventas.length > 0 && marcadosEnPagina === ventas.length;

  const ocupada =
    seleccion.size > 0 ||
    reasignandoSeleccion ||
    [ventaComentarios, ventaReasignar, ventaEliminar, ventaFormulario].some(Boolean);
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
          {canceladas && (
            <BotonCanceladas
              activo={canceladas.activo}
              onCambiar={(activo) => {
                setSeleccion(new Map());
                canceladas.onCambiar(activo);
              }}
            />
          )}
          {cargando && <Loader2 size={14} className="animate-spin text-[#0061bd]" aria-label="Cargando" />}
        </span>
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
                vistaAsesor={vistaAsesor}
                soloLectura={soloLectura}
                ocultarColumnaAsesor={ocultarColumnaAsesor}
                estados={estados}
                onCambiarEstado={(valor) => cambiarEstado(venta, valor)}
                onVerComentarios={() => setVentaComentarios(venta)}
                onEditar={() => setVentaFormulario(venta)}
                onReasignar={() => setVentaReasignar(venta)}
                onEliminar={puedeEliminar ? () => setVentaEliminar(venta) : undefined}
                seleccionable={seleccionable}
                seleccionada={seleccion.has(venta.id)}
                onSeleccionar={(marcar) => alternar(venta, marcar)}
                resaltada={enVivo?.resaltadas.has(venta.id) ?? false}
              />
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columnas.length + (seleccionable ? 2 : 1)} className="py-10 text-center text-sm font-medium text-slate-400 dark:text-slate-500">
                {error ?? (cargando ? "Cargando registros…" : canceladas?.activo ? "No hay ventas canceladas para mostrar." : "No se encontraron registros con los filtros actuales.")}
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

      {ventaEliminar && (
        <VentaEliminarModal venta={ventaEliminar} onClose={() => setVentaEliminar(null)} onEliminada={() => onRecargar?.()} />
      )}

      {ventaFormulario && (
        <VentaFormularioModal
          venta={ventaFormulario}
          soloLectura={soloLectura}
          onClose={() => setVentaFormulario(null)}
          onGuardado={(cambios) => {
            onVentaActualizada(ventaFormulario.id, cambios);
            if (cambios.estado && cambios.estado.id !== ventaFormulario.estado?.id) onRecargar?.();
          }}
          onComentarioAgregado={(texto) => {
            const cambios = { ultimoComentario: texto, totalComentarios: ventaFormulario.totalComentarios + 1 };
            onVentaActualizada(ventaFormulario.id, cambios);
            setVentaFormulario((actual) => (actual ? { ...actual, ...cambios } : actual));
          }}
        />
      )}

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
  vistaAsesor: boolean;
  soloLectura: boolean;
  ocultarColumnaAsesor: boolean;
  estados: EstadoBase[];
  onCambiarEstado: (valor: string) => void;
  onVerComentarios: () => void;
  onEditar: () => void;
  onReasignar: () => void;
  onEliminar?: () => void;
  seleccionable: boolean;
  seleccionada: boolean;
  onSeleccionar: (marcar: boolean) => void;
  resaltada: boolean;
};

function BotonCanceladas({ activo, onCambiar }: Canceladas) {
  return (
    <button
      type="button"
      onClick={() => onCambiar(!activo)}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-colors",
        activo
          ? "border-amber-600 bg-amber-500 text-white shadow-md hover:bg-amber-600"
          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700",
      )}
    >
      {activo ? <ChevronLeft size={14} /> : <Ban size={14} />}
      {activo ? "Volver a ventas" : "Canceladas"}
    </button>
  );
}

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
  vistaAsesor,
  soloLectura,
  ocultarColumnaAsesor,
  estados,
  onCambiarEstado,
  onVerComentarios,
  onEditar,
  onReasignar,
  onEliminar,
  seleccionable,
  seleccionada,
  onSeleccionar,
  resaltada,
}: VentaRowProps) {
  const color = venta.estado?.color;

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
      <TableCell className="font-mono text-[11px] font-medium text-slate-600 dark:text-slate-300">{venta.dni || "—"}</TableCell>
      <TableCell className="font-black uppercase text-slate-900 dark:text-white">{venta.cliente || "—"}</TableCell>
      <TableCell className="font-mono text-[11px] font-semibold tabular-nums text-slate-700 dark:text-slate-200">{venta.numero}</TableCell>
      {!ocultarColumnaAsesor && (
        <TableCell>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#004a99] text-[10px] font-bold text-white">
              {getInitials(venta.asesor)}
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">{venta.asesor}</span>
          </div>
        </TableCell>
      )}
      <TableCell>
        {vistaAsesor && !soloLectura ? (
          <select
            value={venta.estado ? String(venta.estado.id) : ""}
            onChange={(e) => onCambiarEstado(e.target.value)}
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
            className="inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide"
            style={{ backgroundColor: venta.estado.color, borderColor: venta.estado.color, color: textoSobre(venta.estado.color) }}
          >
            {venta.estado.nombre}
          </span>
        ) : (
          <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            Sin estado
          </span>
        )}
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
          <ActionButton label={soloLectura ? "Ver" : "Ver / Editar"} icon={soloLectura ? <Eye className="h-4 w-4" /> : <SquarePen className="h-4 w-4" />} tono="accion-ambar" onClick={onEditar} />
          {!vistaAsesor && !soloLectura && onEliminar && (
            <ActionButton
              label="Eliminar"
              icon={<Trash2 className="h-4 w-4" />}
              tono="accion-rojo"
              onClick={onEliminar}
            />
          )}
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
