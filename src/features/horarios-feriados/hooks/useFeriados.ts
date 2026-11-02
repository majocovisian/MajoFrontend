"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/axios";
import { getSocketFeriados } from "@/lib/socket";
import type { Feriado } from "@/types/feriado.types";

export function useFeriados() {
  const [feriados, setFeriados] = useState<Feriado[]>([]);
  const [cargando, setCargando] = useState(true);
  const [flashId, setFlashId] = useState<string | null>(null);
  const flashTimer = useRef<any>(null);

  const marcarFlash = (id: string) => {
    setFlashId(id);
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlashId(null), 1200);
  };

  useEffect(() => {
    let activo = true;

    (async () => {
      try {
        const data = await api.get<any, Feriado[]>("/feriados");
        if (activo) setFeriados(data);
      } finally {
        if (activo) setCargando(false);
      }
    })();

    const s = getSocketFeriados();
    const onCambio = ({ tipo, feriado }: any) => {
      setFeriados((prev) => {
        if (tipo === "eliminado") {
          return prev.filter((p) => String(p.id) !== String(feriado.id));
        }
        const existe = prev.some((p) => String(p.id) === String(feriado.id));
        const next = existe
          ? prev.map((p) => (String(p.id) === String(feriado.id) ? feriado : p))
          : [...prev, feriado];
        return next.sort((a, b) => a.fecha.localeCompare(b.fecha));
      });
      if (tipo !== "eliminado") marcarFlash(String(feriado.id));
    };

    s?.on("feriados:actualizado", onCambio);
    return () => {
      activo = false;
      s?.off("feriados:actualizado", onCambio);
    };
  }, []);

  const crear = (payload: any) => api.post("/feriados", payload);

  const actualizar = (id: string, payload: any) =>
    api.put(`/feriados/${id}`, payload);

  const actualizarGrupo = (id: string, payload: any) =>
    api.put(`/feriados/grupo/${id}`, payload);

  const eliminar = (id: string) => api.delete(`/feriados/${id}`, {});

  const eliminarGrupo = (id: string) => api.delete(`/feriados/grupo/${id}`, {});

  return {
    feriados,
    cargando,
    flashId,
    crear,
    actualizar,
    actualizarGrupo,
    eliminar,
    eliminarGrupo,
  };
}
