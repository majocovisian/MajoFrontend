"use client";

import { useEffect, useState } from "react";
import { UsersRound } from "lucide-react";
import { VENTAS_ADMIN_TABS, VENTAS_REGISTROS_POR_PAGINA, type VentasTabId } from "../constants/ventas.constants";
import { useVentas } from "../hooks/useVentas";
import { ventasService } from "../services/ventasService";
import { HojasDiarias } from "./HojasDiarias";
import { VentasAsesores } from "./VentasAsesores";
import { VentasEstados } from "./VentasEstados";
import { VentasFiltros } from "./VentasFiltros";
import { VentasHeader } from "./VentasHeader";
import { VentasTable } from "./VentasTable";
import { VentasTabs } from "./VentasTabs";

type VentasAdminProps = {
  titulo: string;
  esSupervisor: boolean;
  soloLectura: boolean;
};

export function VentasAdmin({ titulo, esSupervisor, soloLectura }: VentasAdminProps) {
  const [activeTab, setActiveTab] = useState<VentasTabId>("general");
  const [sinEquipo, setSinEquipo] = useState(false);
  const datos = useVentas(VENTAS_REGISTROS_POR_PAGINA[0]);

  useEffect(() => {
    if (!esSupervisor) return;
    let vigente = true;
    ventasService
      .opcionesFiltro()
      .then((opciones) => vigente && setSinEquipo(opciones.asesores.length === 0))
      .catch(() => undefined);
    return () => {
      vigente = false;
    };
  }, [esSupervisor]);

  return (
    <>
      <VentasHeader
        title={titulo}
        badge={`${datos.total} ${datos.canceladas ? "cancelada" : "venta"}${datos.total === 1 ? "" : "s"}`}
        description={
          esSupervisor
            ? "Ventas y seguimientos de los asesores a tu cargo"
            : "Consolidado general de ventas y seguimientos de todos los asesores comerciales"
        }
      />
      {sinEquipo ? (
        <section className="flex flex-col items-center rounded-md border border-slate-200 bg-white px-6 py-14 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#004a99]/10 text-[#004a99] dark:bg-blue-300/10 dark:text-blue-200">
            <UsersRound size={26} />
          </span>
          <h2 className="mt-4 text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">Aún no tienes asesores a cargo</h2>
          <p className="mt-1 max-w-md text-sm font-medium text-slate-500 dark:text-slate-400">
            Cuando el administrador te asigne un equipo, aquí verás las ventas y seguimientos de tus asesores.
          </p>
        </section>
      ) : (
        <>
          <VentasTabs
            tabs={
              esSupervisor
                ? VENTAS_ADMIN_TABS.filter((tab) => tab.id === "general" || (tab.id === "asignaciones" && !soloLectura)).map((tab) =>
                    tab.id === "asignaciones" ? { ...tab, label: "Mis Asesores" } : tab,
                  )
                : VENTAS_ADMIN_TABS
            }
            active={activeTab}
            onChange={setActiveTab}
          />
          {activeTab === "estados" && !esSupervisor ? (
            <VentasEstados />
          ) : activeTab === "asignaciones" && !soloLectura ? (
            <VentasAsesores puedeEliminar={!esSupervisor} />
          ) : (
            <>
              <VentasFiltros key={String(datos.canceladas)} canceladas={datos.canceladas} aplicados={datos.filtros} onAplicar={datos.aplicarFiltros} ocultarSupervisor={esSupervisor} />
              <VentasTable
                ventas={datos.ventas}
                total={datos.total}
                pagina={datos.pagina}
                porPagina={datos.porPagina}
                busqueda={datos.busqueda}
                cargando={datos.cargando}
                error={datos.error}
                onPagina={datos.setPagina}
                onPorPagina={datos.cambiarPorPagina}
                onBusqueda={datos.setBusqueda}
                onVentaActualizada={datos.actualizarVenta}
                onRecargar={datos.recargar}
                soloLectura={soloLectura}
                puedeEliminar={!esSupervisor}
                canceladas={{ activo: datos.canceladas, onCambiar: datos.cambiarCanceladas }}
                enVivo={{
                  activo: datos.enVivo,
                  conectado: datos.conectado,
                  pausado: datos.pausado,
                  resaltadas: datos.resaltadas,
                  onCambiar: datos.cambiarEnVivo,
                  onPausar: datos.pausar,
                }}
              />
              <HojasDiarias conTodas activa={datos.hoja} onCambiar={datos.cambiarHoja} />
            </>
          )}
        </>
      )}
    </>
  );
}
