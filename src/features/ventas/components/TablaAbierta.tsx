import type { TablaVentas } from "../services/tablasService";
import { AvisoCompartida } from "./SelectorTablas";
import { TablaPersonalizada } from "./TablaPersonalizada";
import { VentasAsesor } from "./VentasAsesor";

type TablaAbiertaProps = {
  tabla: TablaVentas;
  usuario: { id: number; nombre: string };
  esEmpleado: boolean;
};

export function TablaAbierta({ tabla, usuario, esEmpleado }: TablaAbiertaProps) {
  const ajena = tabla.responsable && tabla.responsable.id !== usuario.id;
  const soloLectura = (tabla.tipo === "vodafone" ? tabla.accesos.canceladas : tabla.accesos.general) !== "editar";

  return (
    <>
      {ajena && <AvisoCompartida propietario={tabla.responsable!.nombre} soloLectura={soloLectura} />}
      {tabla.tipo === "vodafone" && tabla.responsable ? (
        <VentasAsesor titulo={tabla.nombre} idAsesor={tabla.responsable.id} soloLectura={soloLectura} />
      ) : (
        <TablaPersonalizada tabla={tabla} usuario={usuario} esEmpleado={esEmpleado} />
      )}
    </>
  );
}
