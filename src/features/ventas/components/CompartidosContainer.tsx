"use client";

import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Database, Eye, Lock, Pencil, Table2, UsersRound, type LucideIcon } from "lucide-react";
import { textoSobre } from "@/features/bases/lib/coloresEstado";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { getInitials } from "@/lib/media";
import { cn } from "@/lib/utils";
import { useTablasVentas } from "../hooks/useTablasVentas";
import { compartidasCon, puedeAbrirBase, puedeAbrirTabla } from "../lib/agruparTablas";
import { ORIGENES_COMPARTIDOS, type OrigenCompartidos } from "../lib/origenCompartidos";
import type { NivelAcceso } from "../services/tablasService";
import { AvisoCompartida } from "./SelectorTablas";
import { TablaAbierta } from "./TablaAbierta";
import { BaseDiariaAsesor } from "./VentasAsesorDetalle";

type Vista = "tabla" | "base";

const VOLVER =
  "inline-flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-[11px] font-black uppercase text-slate-600 shadow-sm transition-colors hover:border-[#004a99] hover:text-[#004a99] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-300 dark:hover:text-blue-200";

export function CompartidosContainer({ origen }: { origen: OrigenCompartidos }) {
  const { href, volver } = ORIGENES_COMPARTIDOS[origen];
  const { role, user } = useLayoutSession();
  const { tablas, error } = useTablasVentas();
  const [abierta, setAbierta] = useState<{ id: number; vista: Vista } | null>(null);

  const idUsuario = Number(user.id);
  const compartidas = compartidasCon(tablas ?? [], idUsuario, role === "supervisor").filter((t) => origen !== "base" || t.responsable);
  const tabla = compartidas.find((t) => t.id === abierta?.id);
  const vista = tabla && (abierta?.vista === "base" ? puedeAbrirBase(tabla) : puedeAbrirTabla(tabla)) ? abierta?.vista : null;

  if (tabla && vista) {
    return (
      <div className="w-full h-full space-y-6 bg-transparent p-6">
        <button type="button" onClick={() => setAbierta(null)} className={VOLVER}>
          <ArrowLeft size={14} />
          Compartidos
        </button>
        {vista === "tabla" ? (
          <TablaAbierta key={tabla.id} tabla={tabla} usuario={{ id: idUsuario, nombre: user.name }} esEmpleado={role === "empleado"} />
        ) : (
          <>
            <p className="text-lg font-black uppercase tracking-tight text-[#004a99] dark:text-white">Base · {tabla.nombre}</p>
            <AvisoCompartida propietario={tabla.responsable!.nombre} soloLectura={tabla.accesos.base !== "editar"} />
            <BaseDiariaAsesor
              key={tabla.id}
              idAsesor={tabla.responsable!.id}
              mensajeVacio="No hay clientes asignados este día."
              editable
              soloLectura={tabla.accesos.base !== "editar"}
            />
          </>
        )}
      </div>
    );
  }

  return (
    <div className="w-full h-full space-y-6 bg-transparent p-6">
      <Link href={href} className={VOLVER}>
        <ArrowLeft size={14} />
        {volver}
      </Link>

      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <UsersRound size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">Trabajo en equipo</p>
            <h1 className="mt-1 text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">Compartidos conmigo</h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">Las tablas y bases de tus compañeros a las que tienes acceso</p>
          </div>
        </div>
        {compartidas.length > 0 && (
          <p className="text-right">
            <span className="block text-3xl font-black leading-none tabular-nums text-[#004a99] dark:text-white">{compartidas.length}</span>
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{compartidas.length === 1 ? "compartida" : "compartidas"}</span>
          </p>
        )}
      </header>

      {compartidas.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
          <UsersRound size={32} className="text-slate-300 dark:text-slate-600" />
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            {tablas ? "Nadie ha compartido tablas contigo." : error ? "No se pudieron cargar las tablas. Recarga la página." : "Cargando…"}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {compartidas.map((t) => (
            <li
              key={t.id}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-slate-900"
              style={{ borderLeft: `5px solid ${t.color}` }}
            >
              <div className="flex min-w-0 items-center gap-4">
                <span
                  aria-hidden
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-black"
                  style={{ backgroundColor: t.color, color: textoSobre(t.color) }}
                >
                  {getInitials(t.responsable?.nombre ?? t.nombre)}
                </span>
                <div className="min-w-0">
                  <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {t.plantilla.nombre}
                  </span>
                  <h2 className="mt-1 text-base font-black uppercase leading-tight text-slate-900 dark:text-white">{t.nombre}</h2>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.responsable ? `Compartida por ${t.responsable.nombre}` : "Tabla general de ventas"} <EtiquetaVendedorVodafone id={t.responsable?.id} className="ml-2" /></p>
                </div>
              </div>
              <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
                <BotonVista
                  texto={t.responsable ? "Tabla" : "Tabla general"}
                  icono={Table2}
                  nivel={puedeAbrirTabla(t) ? (t.tipo === "vodafone" ? t.accesos.canceladas : t.accesos.general) : undefined}
                  onClick={() => setAbierta({ id: t.id, vista: "tabla" })}
                />
                {t.responsable && (
                  <BotonVista
                    texto="Base"
                    icono={Database}
                    nivel={puedeAbrirBase(t) ? t.accesos.base : undefined}
                    onClick={() => setAbierta({ id: t.id, vista: "base" })}
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type BotonVistaProps = {
  texto: string;
  icono: LucideIcon;
  nivel?: NivelAcceso;
  onClick: () => void;
};

function BotonVista({ texto, icono: Icono, nivel, onClick }: BotonVistaProps) {
  const permiso = !nivel
    ? { texto: "Sin acceso", icono: Lock, clase: "bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500" }
    : nivel === "editar"
      ? { texto: "Puedes editar", icono: Pencil, clase: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" }
      : { texto: "Solo ver", icono: Eye, clase: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300" };

  return (
    <button
      type="button"
      disabled={!nivel}
      onClick={onClick}
      className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white py-2.5 pl-2.5 pr-4 text-left transition-all enabled:hover:border-[#004a99] enabled:hover:shadow-md disabled:cursor-not-allowed disabled:border-dashed disabled:bg-transparent dark:border-slate-700 dark:bg-slate-900 dark:enabled:hover:border-blue-300"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#004a99] text-white group-disabled:bg-slate-200 group-disabled:text-slate-400 dark:group-disabled:bg-slate-800">
        <Icono size={18} />
      </span>
      <span className="flex min-w-24 flex-col items-start gap-1">
        <span className="text-sm font-black uppercase leading-none text-slate-900 group-disabled:text-slate-400 dark:text-white dark:group-disabled:text-slate-500">{texto}</span>
        <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-black uppercase", permiso.clase)}>
          <permiso.icono size={11} />
          {permiso.texto}
        </span>
      </span>
    </button>
  );
}
