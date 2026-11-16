"use client";

import { useState } from "react";
import { VENTAS_ADMIN_TABS, type VentasTabId } from "../constants/ventas.constants";
import { VENTAS_ASESORES_MOCK, VENTAS_MOCK } from "../constants/ventas.mock";
import { VentasAsesores } from "./VentasAsesores";
import { VentasFiltros } from "./VentasFiltros";
import { VentasHeader } from "./VentasHeader";
import { VentasTable } from "./VentasTable";
import { VentasTabs } from "./VentasTabs";

export function VentasAdmin() {
  const [activeTab, setActiveTab] = useState<VentasTabId>("general");

  return (
    <>
      <VentasHeader
        title="Tabla de ventas — Listado general"
        badge="Todos los asesores"
        description="Consolidado general de ventas y seguimientos de todos los asesores comerciales"
      />
      <VentasTabs tabs={VENTAS_ADMIN_TABS} active={activeTab} onChange={setActiveTab} />
      {activeTab === "asignaciones" ? (
        <VentasAsesores asesores={VENTAS_ASESORES_MOCK} />
      ) : (
        <>
          <VentasFiltros />
          <VentasTable ventas={VENTAS_MOCK} />
        </>
      )}
    </>
  );
}
