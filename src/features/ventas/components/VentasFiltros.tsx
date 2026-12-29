"use client";

import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Filter, RotateCcw } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { CustomSelect } from "@/features/reportes/components/CustomSelect";
import { CargoAsesor } from "@/features/bases/components/AsesorSelect";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { useCambiosVentas } from "../hooks/useCambiosVentas";
import { filtrosIniciales, haceUnMes, hoyVentas, VENTAS_TIPOS_FECHA, type VentasFiltrosState } from "../constants/ventas.constants";
import { useSeguimientos } from "../hooks/useSeguimientos";
import { ventasService, type OpcionesFiltroVentas } from "../services/ventasService";
import { SelectBuscable, type OpcionBuscable } from "./SelectBuscable";

const DATE_INPUT_CLASS =
  "flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:scheme-dark";

function CampoFiltro({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">{label}</Label>
      {children}
    </div>
  );
}

function PuntoColor({ color }: { color: string }) {
  return <span className="h-3 w-3 shrink-0 rounded-full ring-1 ring-black/10" style={{ backgroundColor: color }} />;
}

const LAYOUTS = {
  admin: { grid: "xl:grid-cols-5", acciones: "sm:col-span-2 lg:col-span-3 xl:col-span-4" },
  asesor: { grid: "xl:grid-cols-4", acciones: "sm:col-span-2 lg:col-span-1 xl:col-span-4" },
  supervisor: { grid: "xl:grid-cols-5", acciones: "sm:col-span-2 lg:col-span-1 xl:col-span-5" },
};

type VentasFiltrosProps = {
  aplicados: VentasFiltrosState;
  onAplicar: (filtros: VentasFiltrosState) => void;
  vistaAsesor?: boolean;
  ocultarSupervisor?: boolean;
  asesorFijo?: boolean;
};

export function VentasFiltros({ aplicados, onAplicar, vistaAsesor = false, ocultarSupervisor = false, asesorFijo = false }: VentasFiltrosProps) {
  const sinPersonas = vistaAsesor || asesorFijo;
  const porDefecto = { ...filtrosIniciales(), ...(sinPersonas ? { agente: aplicados.agente } : {}) };
  const seguimientos = useSeguimientos();
  const layout = sinPersonas ? LAYOUTS.asesor : ocultarSupervisor ? LAYOUTS.supervisor : LAYOUTS.admin;
  const [filtros, setFiltros] = useState<VentasFiltrosState>(aplicados);
  const { user } = useLayoutSession();
  const idAsesor = vistaAsesor && user?.id ? Number(user.id) : null;
  const [permitido, setPermitido] = useState<string | null>(null);

  const cargarPermiso = useCallback(() => {
    if (idAsesor === null) return;
    ventasService
      .ventasDesde(idAsesor)
      .then(setPermitido)
      .catch(() => undefined);
  }, [idAsesor]);

  useEffect(() => cargarPermiso(), [cargarPermiso]);
  useCambiosVentas(cargarPermiso);

  const mes = haceUnMes();
  const minimo = vistaAsesor ? (permitido && permitido < mes ? permitido : mes) : undefined;
  const maximo = vistaAsesor ? hoyVentas() : undefined;
  const enRango = (fecha: string) => {
    if (!fecha || !minimo || !maximo) return fecha;
    if (fecha < minimo) return minimo;
    return fecha > maximo ? maximo : fecha;
  };
  const [opciones, setOpciones] = useState<OpcionesFiltroVentas>({ supervisores: [], asesores: [] });

  useEffect(() => {
    if (sinPersonas) return;
    let vigente = true;
    ventasService
      .opcionesFiltro()
      .then((datos) => vigente && setOpciones(datos))
      .catch(() => undefined);
    return () => {
      vigente = false;
    };
  }, [sinPersonas]);

  const update = <K extends keyof VentasFiltrosState>(key: K, value: VentasFiltrosState[K]) =>
    setFiltros((prev) => ({ ...prev, [key]: value }));

  const supervisorElegido = opciones.supervisores.find((s) => String(s.id) === filtros.supervisor);

  const asesoresVisibles = useMemo(
    () => (supervisorElegido ? opciones.asesores.filter((a) => supervisorElegido.asesores.includes(a.id)) : opciones.asesores),
    [opciones.asesores, supervisorElegido],
  );

  const opcionesSupervisor: OpcionBuscable[] = useMemo(
    () => [
      { value: "todos", label: `Todos los supervisores (${opciones.supervisores.length})` },
      ...opciones.supervisores.map((s) => ({
        value: String(s.id),
        label: s.nombre,
        detalle: (
          <span className="text-[10px] font-semibold text-slate-400">
            {s.asesores.length === 0
              ? "Sin asesores a cargo"
              : `${s.asesores.length} asesor${s.asesores.length === 1 ? "" : "es"} a cargo`}
          </span>
        ),
      })),
    ],
    [opciones.supervisores],
  );

  const opcionesAgente: OpcionBuscable[] = useMemo(
    () => [
      {
        value: "todos",
        label: supervisorElegido
          ? `Asesores de ${supervisorElegido.nombre.split(" ")[0]} (${asesoresVisibles.length})`
          : `Todos los asesores (${asesoresVisibles.length})`,
      },
      ...asesoresVisibles.map((a) => ({
        value: String(a.id),
        label: a.nombre,
        busqueda: a.cargo ?? "",
        detalle: (
          <span className="flex flex-wrap items-center gap-1">
            {a.cargo && <CargoAsesor cargo={a.cargo} />}
            <EtiquetaVendedorVodafone id={a.id} />
          </span>
        ),
      })),
    ],
    [asesoresVisibles, supervisorElegido],
  );

  const opcionesEstado: OpcionBuscable[] = useMemo(
    () => [
      { value: "todos", label: "Todos los estados" },
      { value: "sin", label: "Sin estado", icono: <PuntoColor color="#CBD5E1" /> },
      ...seguimientos.map((s) => ({ value: String(s.id), label: s.nombre, icono: <PuntoColor color={s.color} /> })),
    ],
    [seguimientos],
  );

  const cambiarSupervisor = (valor: string) => {
    const supervisor = opciones.supervisores.find((s) => String(s.id) === valor);
    setFiltros((prev) => ({
      ...prev,
      supervisor: valor,
      agente: supervisor && prev.agente !== "todos" && !supervisor.asesores.includes(Number(prev.agente)) ? "todos" : prev.agente,
    }));
  };

  const activos = (Object.keys(aplicados) as (keyof VentasFiltrosState)[]).filter(
    (key) => aplicados[key] !== porDefecto[key],
  ).length;
  const hayCambios = (Object.keys(filtros) as (keyof VentasFiltrosState)[]).some((key) => filtros[key] !== aplicados[key]);

  const limpiar = () => {
    setFiltros(porDefecto);
    onAplicar(porDefecto);
  };

  return (
    <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const corregidos = {
            ...filtros,
            fechaInicio: enRango(filtros.fechaInicio) || (minimo ?? ""),
            fechaFin: enRango(filtros.fechaFin),
          };
          setFiltros(corregidos);
          onAplicar(corregidos);
        }}
        className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3", layout.grid)}
      >
        <CampoFiltro label="Tipo de fecha">
          <CustomSelect value={filtros.tipoFecha} onChange={(v) => update("tipoFecha", v)} options={VENTAS_TIPOS_FECHA} />
        </CampoFiltro>
        <CampoFiltro label="Fecha inicio">
          <input
            type="date"
            value={filtros.fechaInicio}
            min={minimo}
            max={filtros.fechaFin || maximo}
            onChange={(e) => update("fechaInicio", e.target.value)}
            className={DATE_INPUT_CLASS}
          />
        </CampoFiltro>
        <CampoFiltro label="Fecha fin">
          <input
            type="date"
            value={filtros.fechaFin}
            min={filtros.fechaInicio || minimo}
            max={maximo}
            onChange={(e) => update("fechaFin", e.target.value)}
            className={DATE_INPUT_CLASS}
          />
        </CampoFiltro>
        {!sinPersonas && (
          <>
            {!ocultarSupervisor && (
              <CampoFiltro label="Supervisor">
                <SelectBuscable
                  value={filtros.supervisor}
                  onChange={cambiarSupervisor}
                  opciones={opcionesSupervisor}
                  placeholderBusqueda="Buscar supervisor..."
                  vacio="No se encontró ningún supervisor."
                />
              </CampoFiltro>
            )}
            <CampoFiltro label={supervisorElegido || ocultarSupervisor ? "Agentes a cargo" : "Agentes"}>
              <SelectBuscable
                value={filtros.agente}
                onChange={(v) => update("agente", v)}
                opciones={opcionesAgente}
                placeholderBusqueda="Buscar asesor..."
                vacio={
                  supervisorElegido && asesoresVisibles.length === 0
                    ? "Este supervisor no tiene asesores a cargo."
                    : "No se encontró ningún asesor."
                }
              />
            </CampoFiltro>
          </>
        )}
        <CampoFiltro label="Estado">
          <SelectBuscable
            value={filtros.estado}
            onChange={(v) => update("estado", v)}
            opciones={opcionesEstado}
            placeholderBusqueda="Buscar estado..."
            vacio="No se encontró ningún estado."
          />
        </CampoFiltro>
        <div className={cn("flex flex-wrap items-end justify-end gap-2", layout.acciones)}>
          <button
            type="button"
            onClick={limpiar}
            className="flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-[11px] font-black uppercase text-slate-600 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw size={14} />
            Limpiar
          </button>
          <button
            type="submit"
            className={cn(
              "flex h-10 items-center gap-2 rounded-full bg-[#004a99] px-4 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd]",
              hayCambios && "ring-2 ring-[#0061bd]/40 ring-offset-2 dark:ring-offset-slate-900",
            )}
          >
            <Filter size={14} />
            Filtrar
            {activos > 0 && (
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-black tabular-nums">{activos}</span>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
