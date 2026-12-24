"use client";

import { useState } from "react";
import { LayoutTemplate, ShieldCheck } from "lucide-react";
import { textoSobre } from "@/features/bases/lib/coloresEstado";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { cn } from "@/lib/utils";
import { useTablasVentas } from "../hooks/useTablasVentas";
import { Boton } from "./ModalVentas";
import { PermisosModal } from "./PermisosModal";
import { PlantillasModal } from "./PlantillasModal";
import { TablaPersonalizada } from "./TablaPersonalizada";
import { VentasAdmin } from "./VentasAdmin";
import { VentasAsesor } from "./VentasAsesor";

export function VentasContainer() {
  const { role, user } = useLayoutSession();
  const { tablas, error, recargar } = useTablasVentas();
  const [elegida, setElegida] = useState<number | null>(null);
  const [modal, setModal] = useState<"plantillas" | "permisos" | null>(null);

  const esAdmin = role === "admin";
  const esEmpleado = !esAdmin && role !== "supervisor";
  const tabla = tablas?.find((t) => t.id === elegida) ?? tablas?.[0];

  if (!tablas || !tabla) {
    return (
      <div className="h-full w-full p-6">
        <p className="rounded-md border border-slate-200 bg-white px-6 py-14 text-center text-sm font-semibold text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          {tablas ? "Aún no tienes acceso a ninguna tabla de ventas. Pídeselo al administrador." : error ? "No se pudieron cargar las tablas de ventas. Recarga la página." : "Cargando tablas…"}
        </p>
      </div>
    );
  }

  const soloLectura = tabla.nivel === "ver";
  const cargo = user.cargo?.replaceAll("_", " ") || user.roleLabel;
  const encabezado = esAdmin ? "Listado general" : esEmpleado ? `${cargo}: ${user.name}` : `Equipo de ${user.name}`;

  return (
    <div className="w-full h-full space-y-6 bg-transparent p-6">
      <p className="text-lg font-black uppercase leading-tight tracking-tight text-[#004a99] md:text-xl dark:text-white">{encabezado}</p>

      {(esAdmin || tablas.length > 1) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Tablas de ventas" className="flex max-w-full gap-2 overflow-x-auto rounded-xl bg-slate-200/60 p-1 dark:bg-slate-800">
            {tablas.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setElegida(t.id)}
                aria-pressed={t.id === tabla.id}
                className={cn(
                  "h-9 shrink-0 rounded-lg px-5 text-xs font-black uppercase shadow-sm transition-shadow",
                  t.id === tabla.id
                    ? "ring-2 ring-[#004a99] ring-offset-2 dark:ring-white dark:ring-offset-slate-900"
                    : "hover:ring-2 hover:ring-slate-400",
                )}
                style={{ backgroundColor: t.color, color: textoSobre(t.color) }}
              >
                {t.nombre}
              </button>
            ))}
          </nav>
          {esAdmin && (
            <div className="flex flex-wrap gap-2">
              <Boton icono={LayoutTemplate} onClick={() => setModal("plantillas")}>
                Gestionar plantillas
              </Boton>
              <Boton icono={ShieldCheck} onClick={() => setModal("permisos")}>
                Permisos
              </Boton>
            </div>
          )}
        </div>
      )}

      {tabla.tipo !== "vodafone" ? (
        <TablaPersonalizada key={tabla.id} tabla={tabla} usuario={{ id: Number(user.id), nombre: user.name }} esEmpleado={esEmpleado} />
      ) : esEmpleado ? (
        <VentasAsesor titulo={tabla.nombre} soloLectura={soloLectura} />
      ) : (
        <VentasAdmin titulo={tabla.nombre} esSupervisor={!esAdmin} soloLectura={soloLectura} />
      )}

      {modal === "plantillas" && <PlantillasModal tablas={tablas} onClose={() => setModal(null)} onCambio={() => void recargar()} />}
      {modal === "permisos" && <PermisosModal tablas={tablas} onClose={() => setModal(null)} />}
    </div>
  );
}
