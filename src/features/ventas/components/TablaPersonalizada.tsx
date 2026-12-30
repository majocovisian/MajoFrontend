"use client";

import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import { useState } from "react";
import { History, Loader2, Lock, Plus, Search, SquarePen, Users } from "lucide-react";
import { toast } from "sonner";
import { TablePagination } from "@/components/shared/TablePagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { mensajeError } from "@/features/bases/services/basesService";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { PermisosTablaModal } from "@/features/plantillas/components/PermisosTablaModal";
import { cn } from "@/lib/utils";
import { VENTAS_REGISTROS_POR_PAGINA } from "../constants/ventas.constants";
import { fondoFila, textoSobre } from "@/features/bases/lib/coloresEstado";
import { useFilasTabla } from "../hooks/useFilasTabla";
import { useOpcionesColumnas, type OpcionColumna } from "../hooks/useOpcionesColumnas";
import { abreEtapa, colorEstado, colorFila, esTablaGeneral, ETAPA_REGISTRO, etapaBloqueada, etapaRegistrada } from "../lib/columnas";
import { tablasService, type ColumnaTabla, type FilaTabla, type Persona, type TablaVentas } from "../services/tablasService";
import { BotonComentario } from "./BotonComentario";
import { FilaHistorialModal } from "./FilaHistorialModal";
import { hoyLima } from "./FechaReporte";
import { etiquetaResponsable, FilaModal } from "./FilaModal";
import { HojasDiarias } from "./HojasDiarias";
import { Boton, CLASE_INPUT } from "./ModalVentas";
import { SelectColor } from "./SelectColor";
import { VentasHeader } from "./VentasHeader";

const CABECERA = "py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400";

// Usa el color del texto para que se distinga sobre cualquier color de fila.
const DIVISOR_ETAPA = "border-l-2 border-l-current/50 pl-4";

const fechaCorta = new Intl.DateTimeFormat("es-PE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Lima" });

type TablaPersonalizadaProps = {
  tabla: TablaVentas;
  usuario: Persona;
  esEmpleado: boolean;
};

export function TablaPersonalizada({ tabla, usuario, esEmpleado }: TablaPersonalizadaProps) {
  const esSubida = tabla.tipo === "subida";
  const esDiaria = esSubida && tabla.accesos.general !== "registrar";
  const esGeneral = esTablaGeneral(tabla.tipo, tabla.responsable);
  const esAdmin = useLayoutSession().role === "admin";
  const datos = useFilasTabla(tabla.id, esDiaria ? hoyLima() : "", esGeneral);
  const { filas, total, consulta, cargando, error } = datos;
  const [editando, setEditando] = useState<{ fila: FilaTabla | null; etapa?: string } | null>(null);
  const [comentando, setComentando] = useState<{ fila: FilaTabla; columna?: ColumnaTabla } | null>(null);
  const [asignando, setAsignando] = useState(false);
  const puedeEditar = tabla.accesos.general === "editar";
  const puedeRegistrar = puedeEditar || tabla.accesos.general === "registrar";
  const conAcciones = puedeEditar || esSubida;
  const { opcionesDe, error: errorOpciones } = useOpcionesColumnas(tabla.id, puedeEditar ? tabla.columnas : []);
  const verResponsable = !tabla.responsable && (!esEmpleado || tabla.tipo === "subida");
  const nombreFila = (fila: FilaTabla) => fila.datos[tabla.columnas[0].id] || "sin nombre";
  const etapaInicial = tabla.columnas.some((c) => c.etapa) ? ETAPA_REGISTRO : undefined;
  const totalColumnas = tabla.columnas.length + 1 + (verResponsable ? 1 : 0) + (conAcciones ? 1 : 0);

  const guardarCelda = async (fila: FilaTabla, columna: ColumnaTabla, valor: string) => {
    if (valor === (fila.datos[columna.id] ?? "")) return;
    try {
      await tablasService.guardarFila(tabla.id, fila.id, { datos: { [columna.id]: valor } });
      datos.recargar();
    } catch (e) {
      toast.error(mensajeError(e, "No se pudo guardar el cambio."));
    }
  };

  const celda = (fila: FilaTabla, columna: ColumnaTabla, indice: number) => {
    const valor = fila.datos[columna.id];
    const { etapa } = columna;
    const enFase = !!etapa && etapa !== ETAPA_REGISTRO;
    const sinIniciar = enFase && !etapaRegistrada(tabla.columnas, etapa, fila.datos);
    const opciones = puedeEditar && !sinIniciar ? opcionesDe(columna) : undefined;
    if (opciones) {
      return <CeldaSelect columna={columna} valor={valor} opciones={opciones} onChange={(nuevo) => void guardarCelda(fila, columna, nuevo)} />;
    }
    if (puedeEditar && enFase && (!sinIniciar || abreEtapa(tabla.columnas, indice))) {
      return (
        <BotonEtapa
          etapa={etapa}
          valor={valor}
          bloqueada={etapaBloqueada(tabla.columnas, etapa, fila.datos)}
          onClick={() => setEditando({ fila, etapa })}
        />
      );
    }
    if (!esSubida && columna.tipo === "comentario" && etapaRegistrada(tabla.columnas, etapa, fila.datos)) {
      return <BotonComentario ultimo={valor} total={fila.historial[columna.id] ?? 0} onClick={() => setComentando({ fila, columna })} />;
    }
    return <ValorColumna columna={columna} valor={valor} />;
  };

  return (
    <>
      <VentasHeader
        title={tabla.nombre}
        badge={`${total} registro${total === 1 ? "" : "s"}`}
        description={puedeEditar ? "Registros de esta tabla" : puedeRegistrar ? "Tus registros" : "Registros de esta tabla · solo lectura"}
      />

      <section
        className="overflow-hidden rounded-md border border-t-4 border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
        style={{ borderTopColor: tabla.color }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            {puedeRegistrar && (
              <Boton tono="primario" icono={Plus} onClick={() => setEditando({ fila: null, etapa: etapaInicial })}>
                Agregar registro
              </Boton>
            )}
            {esGeneral && esAdmin && (
              <Boton icono={Users} onClick={() => setAsignando(true)}>
                Asignar editores
              </Boton>
            )}
            {cargando && <Loader2 size={14} className="animate-spin text-[#0061bd]" aria-label="Cargando" />}
          </div>
          <div className="relative w-full sm:w-72">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={datos.busqueda}
              onChange={(e) => datos.setBusqueda(e.target.value)}
              placeholder="Buscar en la tabla..."
              aria-label="Buscar en la tabla"
              className={cn(CLASE_INPUT, "pl-9")}
            />
          </div>
        </div>

        {(errorOpciones || (error && filas.length > 0)) && (
          <p role="alert" className="border-b border-rose-200 bg-rose-50 px-5 py-2 text-xs font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            {errorOpciones ?? error}
          </p>
        )}

        <Table className="text-xs">
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow className="border-b border-slate-200 dark:border-slate-700">
              <TableHead className={cn(CABECERA, "pl-5")}>Fecha</TableHead>
              {verResponsable && <TableHead className={CABECERA}>{etiquetaResponsable(tabla)}</TableHead>}
              {tabla.columnas.map((c, i) => (
                <TableHead key={c.id} className={cn(CABECERA, abreEtapa(tabla.columnas, i) && DIVISOR_ETAPA)}>
                  <div className="min-w-32">{c.nombre}</div>
                </TableHead>
              ))}
              {conAcciones && <TableHead className={cn(CABECERA, "sticky right-0 bg-slate-50 pr-5 text-right dark:bg-slate-800")}>Acciones</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody className={cn("transition-opacity", cargando && filas.length > 0 && "opacity-60")}>
            {filas.map((fila) => {
              const color = colorFila(tabla.columnas, fila.datos);
              return (
                <TableRow
                  key={fila.id}
                  style={color ? { backgroundColor: fondoFila(color) } : undefined}
                  className={cn(
                    "border-b border-white font-semibold text-slate-700 [--fondo-fila:#ffffff] dark:border-slate-900 dark:text-slate-200 dark:[--fondo-fila:#0f172a]",
                    !color && "bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800",
                  )}
                >
                  <TableCell className="py-3.5 pl-5 tabular-nums">{fechaCorta.format(new Date(fila.creado_en))}</TableCell>
                  {verResponsable && <TableCell>{fila.usuario.nombre} <EtiquetaVendedorVodafone id={fila.usuario.id} className="ml-2" /></TableCell>}
                  {tabla.columnas.map((c, i) => (
                    <TableCell key={c.id} title={fila.datos[c.id]} className={cn(abreEtapa(tabla.columnas, i) && DIVISOR_ETAPA)}>
                      <div className="w-0 min-w-full truncate p-0.5 [&>button]:max-w-full">{celda(fila, c, i)}</div>
                    </TableCell>
                  ))}
                  {conAcciones && (
                    <TableCell className="sticky right-0 bg-inherit pr-5">
                      <div className="flex justify-end gap-2">
                        {esSubida && (
                          <BotonFila etiqueta={`Historial de cambios: ${nombreFila(fila)}`} icono={History} tono="accion-azul" onClick={() => setComentando({ fila })} />
                        )}
                        {puedeEditar && (
                          <BotonFila etiqueta={`Editar registro: ${nombreFila(fila)}`} icono={SquarePen} tono="accion-ambar" onClick={() => setEditando({ fila, etapa: etapaInicial })} />
                        )}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
            {filas.length === 0 && (
              <TableRow>
                <TableCell colSpan={totalColumnas} className="py-10 text-center text-sm font-medium text-slate-400">
                  {error ?? (cargando ? "Cargando registros…" : consulta.search ? "Ningún registro coincide con la búsqueda." : "Aún no hay registros en esta tabla.")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <TablePagination
          currentPage={consulta.page}
          totalPages={Math.max(1, Math.ceil(total / consulta.limit))}
          totalItems={total}
          pageSize={consulta.limit}
          onPageChange={(page) => datos.cambiar({ page })}
          pageSizeOptions={VENTAS_REGISTROS_POR_PAGINA}
          onPageSizeChange={(limit) => datos.cambiar({ limit })}
        />
      </section>

      {esDiaria && <HojasDiarias activa={consulta.hoja} onCambiar={datos.cambiarHoja} conTodas={esAdmin} />}

      {asignando && <PermisosTablaModal tabla={tabla} seccion="general" subida onClose={() => setAsignando(false)} />}

      {editando && (
        <FilaModal
          tabla={tabla}
          fila={editando.fila}
          etapa={editando.etapa}
          usuario={usuario}
          eligeResponsable={puedeEditar && !esEmpleado && !tabla.responsable}
          onClose={() => setEditando(null)}
          onGuardada={() => {
            toast.success("Registro guardado");
            setEditando(null);
            if (!editando.fila && consulta.hoja) datos.cambiarHoja(hoyLima());
            datos.recargar();
          }}
        />
      )}

      {comentando && (
        <FilaHistorialModal tabla={tabla} {...comentando} onClose={() => setComentando(null)} onComentado={datos.recargar} />
      )}

    </>
  );
}

function ValorColumna({ columna, valor }: { columna: ColumnaTabla; valor?: string }) {
  const color = colorEstado(columna, valor);
  if (!color) return valor || "—";
  return (
    <span className="inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide" style={{ backgroundColor: color, borderColor: color, color: textoSobre(color) }}>
      {valor}
    </span>
  );
}

type CeldaSelectProps = {
  columna: ColumnaTabla;
  valor?: string;
  opciones: OpcionColumna[];
  onChange: (valor: string) => void;
};

function CeldaSelect({ columna, valor = "", opciones, onChange }: CeldaSelectProps) {
  const lista = valor && !opciones.some((o) => o.nombre === valor) ? [{ nombre: valor }, ...opciones] : opciones;
  return (
    <SelectColor
      value={valor}
      onChange={onChange}
      etiqueta={columna.nombre}
      color={colorEstado(columna, valor)}
      vacio={valor && columna.obligatoria ? undefined : "Sin seleccionar"}
      opciones={lista.map(({ nombre }) => ({ value: nombre, label: nombre }))}
      className="w-full"
    />
  );
}

function BotonEtapa({ etapa, valor, bloqueada, onClick }: { etapa?: string; valor?: string; bloqueada: boolean; onClick: () => void }) {
  const Icono = bloqueada ? Lock : valor ? SquarePen : Plus;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={bloqueada}
      aria-label={`${valor ? "Editar" : "Completar"} ${etapa}`}
      title={bloqueada ? "Primero completa la fase anterior" : (valor ?? `Completar ${etapa}`)}
      className="flex max-w-full items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 shadow-sm transition-colors hover:border-[#0061bd] hover:text-[#0061bd] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
    >
      <Icono size={12} className="shrink-0" />
      <span className="truncate">{valor || (bloqueada ? "Bloqueado" : "Completar")}</span>
    </button>
  );
}

function BotonFila({ etiqueta, icono: Icono, tono, onClick }: { etiqueta: string; icono: typeof SquarePen; tono: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={etiqueta}
      title={etiqueta}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-xl border transition-colors",
        tono,
      )}
    >
      <Icono size={16} />
    </button>
  );
}
