import type { ColumnaTabla, FilaTabla, TablaVentas } from "../services/tablasService";

export const ETAPA_REGISTRO = "Registro";

export const esTablaGeneral = (tipo: TablaVentas["tipo"], responsable: TablaVentas["responsable"]) => tipo === "subida" && !responsable;

export const colorEstado = (columna: ColumnaTabla, valor?: string) => columna.opciones?.find((o) => o.nombre === valor)?.color;

/** El estado de la última etapa registrada decide el color de la fila. */
export function colorFila(columnas: ColumnaTabla[], datos: FilaTabla["datos"]) {
  const ultima = columnas.findLast((c) => c.tipo === "estado" && datos[c.id]);
  return ultima && colorEstado(ultima, datos[ultima.id]);
}

/** Primera columna de cada etapa posterior al registro: desde ella se abre su formulario. */
export const abreEtapa = (columnas: ColumnaTabla[], indice: number) => {
  const { etapa } = columnas[indice];
  return !!etapa && etapa !== ETAPA_REGISTRO && columnas[indice - 1]?.etapa !== etapa;
};

/** Una etapa con estado admite comentarios sueltos solo cuando ya se registró. */
export const etapaRegistrada = (columnas: ColumnaTabla[], etapa: string | undefined, datos: FilaTabla["datos"]) =>
  columnas.every((c) => c.tipo !== "estado" || c.etapa !== etapa || !!datos[c.id]);

/** Una etapa con estado queda bloqueada hasta que la anterior tenga el suyo. */
export function etapaBloqueada(columnas: ColumnaTabla[], etapa: string | undefined, datos: FilaTabla["datos"]) {
  const estados = columnas.filter((c) => c.tipo === "estado");
  const anterior = estados[estados.findIndex((c) => c.etapa === etapa) - 1];
  return !!anterior && !datos[anterior.id];
}
