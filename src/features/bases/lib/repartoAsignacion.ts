import type { AsesorBase } from "../types/bases.types";

export type FilaAsignacion = {
  key: string;
  asesor: AsesorBase | null;
  cantidad: number;
};

export const MINIMO_PARA_DISTRIBUIR = 2;

export const totalAsignado = (filas: FilaAsignacion[]) => filas.reduce((suma, fila) => suma + fila.cantidad, 0);

export function repartirEquitativo(filas: FilaAsignacion[], total: number): FilaAsignacion[] {
  const activas = filas.filter((fila) => fila.asesor);
  if (activas.length === 0) return filas.map((fila) => ({ ...fila, cantidad: 0 }));

  const base = Math.floor(total / activas.length);
  const sobrante = total % activas.length;
  let posicion = 0;

  return filas.map((fila) => {
    if (!fila.asesor) return { ...fila, cantidad: 0 };
    const cantidad = base + (posicion < sobrante ? 1 : 0);
    posicion++;
    return { ...fila, cantidad };
  });
}

export function ajustarCantidad(
  filas: FilaAsignacion[],
  key: string,
  solicitada: number,
  total: number,
): FilaAsignacion[] {
  const indice = filas.findIndex((fila) => fila.key === key);
  if (indice < 0 || !filas[indice].asesor) return filas;

  const resultado = filas.map((fila) => ({ ...fila }));
  const actual = resultado[indice].cantidad;
  const nueva = Math.max(0, Math.min(Math.floor(Number.isFinite(solicitada) ? solicitada : 0), total));
  const indicesActivos = resultado.flatMap((fila, i) => (fila.asesor ? [i] : []));
  const indiceUltimo = indicesActivos[indicesActivos.length - 1];
  let libres = total - totalAsignado(resultado);

  if (indice === indiceUltimo) {
    resultado[indice].cantidad = Math.min(nueva, actual + libres);
    return resultado;
  }

  const delta = nueva - actual;

  if (delta < 0) {
    resultado[indice].cantidad = nueva;
    resultado[indiceUltimo].cantidad += -delta;
    return resultado;
  }

  let faltante = delta;
  const desdePendientes = Math.min(faltante, libres);
  libres -= desdePendientes;
  faltante -= desdePendientes;

  for (let i = indicesActivos.length - 1; i >= 0 && faltante > 0; i--) {
    const donante = indicesActivos[i];
    if (donante === indice) continue;
    const tomado = Math.min(faltante, resultado[donante].cantidad);
    resultado[donante].cantidad -= tomado;
    faltante -= tomado;
  }

  resultado[indice].cantidad = nueva - faltante;
  return resultado;
}
