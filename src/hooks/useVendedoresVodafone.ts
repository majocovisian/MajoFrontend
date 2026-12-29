"use client";

import { useSyncExternalStore } from "react";
import { vendedoresVodafoneService } from "@/features/ventas/services/vendedoresVodafoneService";
import { getSocketVentas, offReconnect } from "@/lib/socket";

let vendedores: ReadonlySet<number> | null = null;
const oyentes = new Set<() => void>();
let desconectar: (() => void) | null = null;

function publicar(ids: number[]) {
  vendedores = new Set(ids);
  oyentes.forEach((avisar) => avisar());
}

function recargar() {
  vendedoresVodafoneService
    .ids()
    .then(publicar)
    .catch(() => publicar([...(vendedores ?? [])]));
}

function conectar() {
  recargar();
  const socket = getSocketVentas(recargar);
  socket?.on("ventas:tablas", recargar);
  return () => {
    socket?.off("ventas:tablas", recargar);
    offReconnect("ventas", recargar);
  };
}

function suscribir(avisar: () => void) {
  oyentes.add(avisar);
  desconectar ??= conectar();
  return () => {
    oyentes.delete(avisar);
    if (oyentes.size > 0) return;
    desconectar?.();
    desconectar = null;
  };
}

export const useVendedoresVodafone = () =>
  useSyncExternalStore(
    suscribir,
    () => vendedores,
    () => null,
  );
