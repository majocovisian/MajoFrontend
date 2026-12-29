"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, UsersRound } from "lucide-react";
import { VENTAS_ADMIN_TABS, VENTAS_REGISTROS_POR_PAGINA, type VentasTabId } from "../constants/ventas.constants";
import { useVentas } from "../hooks/useVentas";
import { ventasService } from "../services/ventasService";
import { VendedoresVodafoneModal } from "./VendedoresVodafoneModal";
import { VentasAsesores } from "./VentasAsesores";
import { VentasFiltros } from "./VentasFiltros";
import { VentasHeader } from "./VentasHeader";
import { VentasTable } from "./VentasTable";
import { VentasTabs } from "./VentasTabs";

export type PerfilConsolidado = "admin" | "supervisor" | "vendedor";

const DESCRIPCIONES: Record<PerfilConsolidado, string> = {
  admin: "Consolidado general de ventas y seguimientos de todos los asesores comerciales",
  supervisor: "Ventas y seguimientos de los asesores a tu cargo",
  vendedor: "Todas las ventas canceladas, en modo consulta",
};

type VentasAdminProps = {
  titulo: string;
  perfil: PerfilConsolidado;
  soloLectura: boolean;
};

export function VentasAdmin({ titulo, perfil, soloLectura }: VentasAdminProps) {
  const esSupervisor = perfil === "supervisor";
  const [activeTab, setActiveTab] = useState<VentasTabId>(soloLectura ? "general" : "asignaciones");
  const [gestionandoVendedores, setGestionandoVendedores] = useState(false);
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
        badge={`${datos.total} venta${datos.total === 1 ? "" : "s"}`}
        description={DESCRIPCIONES[perfil]}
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
          {perfil !== "vendedor" && <VentasTabs
            tabs={
              esSupervisor
                ? VENTAS_ADMIN_TABS.filter((tab) => tab.id === "general" || (tab.id === "asignaciones" && !soloLectura)).map((tab) =>
                    tab.id === "asignaciones" ? { ...tab, label: "Mis Asesores" } : tab,
                  )
                : VENTAS_ADMIN_TABS
            }
            active={activeTab}
            onChange={setActiveTab}
          />}
          {activeTab === "asignaciones" && !soloLectura ? (
            <VentasAsesores />
          ) : (
            <>
              <VentasFiltros aplicados={datos.filtros} onAplicar={datos.aplicarFiltros} ocultarSupervisor={esSupervisor} />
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
                accion={
                  perfil === "admin" ? (
                    <button
                      type="button"
                      onClick={() => setGestionandoVendedores(true)}
                      className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#004a99] px-3 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd]"
                    >
                      <BadgeCheck size={14} />
                      Vendedores Vodafone
                    </button>
                  ) : undefined
                }
                enVivo={{
                  activo: datos.enVivo,
                  conectado: datos.conectado,
                  pausado: datos.pausado,
                  resaltadas: datos.resaltadas,
                  onCambiar: datos.cambiarEnVivo,
                  onPausar: datos.pausar,
                }}
              />
            </>
          )}
        </>
      )}
      {gestionandoVendedores && <VendedoresVodafoneModal onClose={() => setGestionandoVendedores(false)} />}
    </>
  );
}
