"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { esTablaGeneral } from "@/features/ventas/lib/columnas";
import { TablaPersonalizada } from "@/features/ventas/components/TablaPersonalizada";
import { VentasAsesorDetalle, type VistaAsesor } from "@/features/ventas/components/VentasAsesorDetalle";
import { tablasService, type Seccion, type TablaVentas } from "@/features/ventas/services/tablasService";
import { ventasService } from "@/features/ventas/services/ventasService";
import { useConsultaVentas } from "../hooks/useConsultaVentas";
import { Aviso, CLASE_BOTON_FILA, Volver } from "./comunes";
import { NOMBRE_SECCION, PermisosTablaModal } from "./PermisosTablaModal";

export function TablaAdmin({ idPlantilla, idTabla }: { idPlantilla: number; idTabla: number }) {
  const consulta = useCallback(() => tablasService.listar().then((lista) => ({ tabla: lista.find((t) => t.id === idTabla) })), [idTabla]);
  const { datos, error } = useConsultaVentas(consulta);
  const panel = `/plantillas/${idPlantilla}`;
  const tabla = datos?.tabla;

  return (
    <div className="h-full w-full space-y-6 p-6">
      {tabla?.tipo === "vodafone" && tabla.responsable ? (
        <TablaVodafoneAdmin tabla={tabla} idAsesor={tabla.responsable.id} panel={panel} />
      ) : (
        <>
          <Volver href={panel} texto="Panel" />
          {tabla ? <TablaGeneralAdmin tabla={tabla} /> : <Aviso>{error ?? (datos ? "Esta tabla ya no existe." : "Cargando tabla…")}</Aviso>}
        </>
      )}
    </div>
  );
}

function BotonPermisos({ tabla, seccion }: { tabla: TablaVentas; seccion: Seccion }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setAbierto(true)} className={CLASE_BOTON_FILA}>
        <ShieldCheck size={14} />
        Permisos de {NOMBRE_SECCION[seccion]}
      </button>
      {abierto && <PermisosTablaModal tabla={tabla} seccion={seccion} subida={tabla.tipo === "subida"} onClose={() => setAbierto(false)} />}
    </>
  );
}

function TablaGeneralAdmin({ tabla }: { tabla: TablaVentas }) {
  const { user } = useLayoutSession();
  return (
    <>
      {!esTablaGeneral(tabla.tipo, tabla.responsable) && (
        <div className="flex justify-end">
          <BotonPermisos tabla={tabla} seccion="general" />
        </div>
      )}
      <TablaPersonalizada tabla={tabla} usuario={{ id: Number(user.id), nombre: user.name }} esEmpleado={false} />
    </>
  );
}

function TablaVodafoneAdmin({ tabla, idAsesor, panel }: { tabla: TablaVentas; idAsesor: number; panel: string }) {
  const router = useRouter();
  const [vista, setVista] = useState<VistaAsesor>("base");
  const consulta = useCallback(() => ventasService.resumenAsesores().then((lista) => lista.find((a) => a.id === idAsesor)), [idAsesor]);
  const { datos: asesor } = useConsultaVentas(consulta);

  return (
    <>
      <h1 className="text-lg font-black uppercase tracking-tight text-[#004a99] dark:text-white">{tabla.nombre}</h1>
      <VentasAsesorDetalle
        asesor={asesor ?? { ...tabla.responsable!, cargo: null, activo: true, totalClientes: 0 }}
        vista={vista}
        onCambiarVista={setVista}
        onVolver={() => router.push(panel)}
        accion={<BotonPermisos key={vista} tabla={tabla} seccion={vista === "base" ? "base" : "canceladas"} />}
      />
    </>
  );
}
