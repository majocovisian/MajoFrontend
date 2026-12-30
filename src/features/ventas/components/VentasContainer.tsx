"use client";

import { useVendedoresVodafone } from "@/hooks/useVendedoresVodafone";
import { useState } from "react";
import { Ban } from "lucide-react";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { useTablasVentas } from "../hooks/useTablasVentas";
import { agruparTablas, compartidasCon, puedeAbrirTabla } from "../lib/agruparTablas";
import { esTablaGeneral } from "../lib/columnas";
import { BotonCompartidos } from "./BotonCompartidos";
import { SelectorTablas, type GrupoTablas } from "./SelectorTablas";
import { TablaAbierta } from "./TablaAbierta";
import { VentasAdmin } from "./VentasAdmin";

const CONSOLIDADO = 0;

export function VentasContainer() {
  const { role, user } = useLayoutSession();
  const { tablas, error } = useTablasVentas();
  const [elegida, setElegida] = useState<number | null>(null);

  const esAdmin = role === "admin";
  const esGestor = esAdmin || role === "supervisor";
  const idUsuario = Number(user.id);
  const idsVendedores = useVendedoresVodafone();
  const vendedor = role !== "empleado" ? false : idsVendedores && idsVendedores.has(Number(user.id));

  const visibles = (tablas ?? []).filter((t) => (t.tipo === "vodafone" ? !esGestor && puedeAbrirTabla(t) : esAdmin ? t.tipo !== "subida" || !t.responsable : !esTablaGeneral(t.tipo, t.responsable)));
  const compartidas = esAdmin ? 0 : compartidasCon(tablas ?? [], idUsuario, esGestor).length;
  const vodafone = (tablas ?? []).filter((t) => t.tipo === "vodafone");
  const consolidado = { id: CONSOLIDADO, nombre: vodafone[0]?.plantilla.nombre ?? "Vodafone", color: vodafone[0]?.color ?? "#E60000" };
  const grupos: GrupoTablas[] = esGestor
    ? [
        { titulo: "Generales", tablas: [consolidado, ...visibles.filter((t) => t.tipo !== "vodafone" && !t.responsable)] },
        { titulo: "Tablas creadas", tablas: visibles.filter((t) => t.tipo !== "vodafone" && t.responsable) },
      ]
    : [
        ...agruparTablas(visibles, idUsuario),
        ...(vendedor ? [{ titulo: "Vendedor Vodafone", tablas: [{ ...consolidado, nombre: "Ventas Canceladas Generales", icono: Ban }] }] : []),
      ];
  const opciones = grupos.flatMap((g) => g.tablas);
  const activa = opciones.find((t) => t.id === elegida) ?? opciones[0];
  const tabla = visibles.find((t) => t.id === activa?.id);

  if (!tablas || vendedor === null || (!activa && compartidas === 0)) {
    return (
      <div className="h-full w-full p-6">
        <p className="rounded-md border border-slate-200 bg-white px-6 py-14 text-center text-sm font-semibold text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          {tablas && vendedor !== null ? "Aún no tienes acceso a ninguna tabla de ventas. Pídeselo al administrador." : error ? "No se pudieron cargar las tablas de ventas. Recarga la página." : "Cargando tablas…"}
        </p>
      </div>
    );
  }

  const cargo = user.cargo?.replaceAll("_", " ") || user.roleLabel;
  const encabezado = esAdmin ? "Listado general" : esGestor ? `Equipo de ${user.name}` : `${cargo}: ${user.name}`;
  const soloConsulta = vodafone.length > 0 && vodafone.every((t) => t.accesos.canceladas !== "editar");

  return (
    <div className="w-full h-full space-y-6 bg-transparent p-6">
      <p className="text-lg font-black uppercase leading-tight tracking-tight text-[#004a99] md:text-xl dark:text-white">{encabezado}</p>

      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        {activa && (opciones.length > 1 || compartidas > 0) && <SelectorTablas grupos={grupos} activa={activa.id} onElegir={setElegida} />}
        <BotonCompartidos origen="tablas" total={compartidas} />
      </div>

      {!activa ? null : !tabla ? (
        <VentasAdmin
          key={esGestor ? "gestor" : "vendedor"}
          titulo={activa.nombre}
          perfil={esAdmin ? "admin" : esGestor ? "supervisor" : "vendedor"}
          soloLectura={!esGestor || (!esAdmin && soloConsulta)}
        />
      ) : (
        <TablaAbierta key={tabla.id} tabla={tabla} usuario={{ id: idUsuario, nombre: user.name }} esEmpleado={!esGestor} />
      )}
    </div>
  );
}
