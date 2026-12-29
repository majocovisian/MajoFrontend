"use client";

import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { canAccessPath } from "@/lib/route-access";
import { puedeUsarBase, useTablasVentas } from "@/features/ventas/hooks/useTablasVentas";
import { useCargaBase } from "../hooks/useCargaBase";
import { useEstadosBase } from "../hooks/useEstadosBase";
import { BasesAsesorVista } from "./BasesAsesorVista";
import { BasesCargaModal } from "./BasesCargaModal";
import { BasesEncabezado } from "./BasesEncabezado";
import { BasesExitoAviso } from "./BasesExitoAviso";
import { BasesRepetidosAviso } from "./BasesRepetidosAviso";
import { BasesTable } from "./BasesTable";
import { BasesUpload } from "./BasesUpload";

export function BasesContainer() {
  const { role, user } = useLayoutSession();
  const { tablas } = useTablasVentas(role === "empleado");

  if (!canAccessPath(role, "/bases", user?.cargo)) return null;
  if (role === "admin") return <BasesAdminVista idUsuario={user?.id ? String(user.id) : null} />;
  if (tablas && user?.id && puedeUsarBase(tablas)) {
    return <BasesAsesorVista idAsesor={Number(user.id)} tablas={tablas} />;
  }
  return (
    <p className="m-6 rounded-md border border-slate-200 bg-white px-6 py-14 text-center text-sm font-semibold text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      {tablas ? "Aún no tienes ninguna base asignada. Aparecerá cuando el administrador te asigne clientes o una tabla." : "Cargando…"}
    </p>
  );
}

function BasesAdminVista({ idUsuario }: { idUsuario: string | null }) {
  const {
    base,
    restaurando,
    descartar,
    progreso,
    error,
    omitidos,
    cerrarOmitidos,
    exito,
    cerrarExito,
    cargar,
    cancelar,
    cambiarEstado,
    actualizarRegistro,
    asignar,
    eliminarRegistro,
  } = useCargaBase(idUsuario);
  const { estados } = useEstadosBase();

  return (
    <div className="w-full h-full space-y-6 bg-transparent p-6">
      <BasesEncabezado
        titulo="Base Vodafone"
        descripcion="Panel de administración y control de bases de datos de clientes"
      />

      {exito && <BasesExitoAviso resultado={exito} onCerrar={cerrarExito} />}

      {omitidos && (
        <BasesRepetidosAviso archivo={omitidos.archivo} repetidos={omitidos.repetidos} onCerrar={cerrarOmitidos} />
      )}

      {restaurando ? (
        <div className="h-72 animate-pulse rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      ) : base ? (
        <BasesTable
          base={base}
          error={error}
          onSubirNuevo={cargar}
          onCambiarEstado={cambiarEstado}
          onActualizarRegistro={actualizarRegistro}
          onAsignar={asignar}
          onEliminar={eliminarRegistro}
          onDescartar={descartar}
          estados={estados}
        />
      ) : (
        <BasesUpload error={error} onSubir={cargar} />
      )}

      {progreso && <BasesCargaModal progreso={progreso} onCancelar={cancelar} />}
    </div>
  );
}
