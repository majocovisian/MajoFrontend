// src/hooks/useFeriados.ts
"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/axios";
import { getSocketFeriados } from "@/lib/socket";

export interface Feriado {
  id: string;
  fecha: string;
  fecha_fin: string | null;
  nombre: string;
  descripcion?: string | null;
  tipo: string; // 'feriado' | 'no_laborable' | 'jornada_parcial'
  aplica_todos: boolean;
  id_empleado: string | null;
  es_laborable: boolean;
  es_medio_dia: boolean;
  hora_limite: string | null;
  horas_extras_aplica: boolean;
  horas_extras_tipo: string;
  requiere_autorizacion: boolean;
  usuario?: { usuario_detalle?: { nombres: string; apellidos: string } } | null;
}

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
        // ✅ el 2º genérico: el interceptor ya devuelve el array directo
        const data = await api.get<any, Feriado[]>("/feriados");
        if (activo) setFeriados(data);
      } finally {
        if (activo) setCargando(false);
      }
    })();

    // tiempo real: merge sin refetch → sin parpadeo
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

  // ===== operaciones =====
  const crear = (payload: any) => api.post("/feriados", payload);

  const actualizar = (id: string, payload: any) =>
    api.put(`/feriados/${id}`, payload);

  // ✅ edita el grupo completo (borra y recrea los N registros)
  const actualizarGrupo = (id: string, payload: any) =>
    api.put(`/feriados/grupo/${id}`, payload);

  const eliminar = (id: string) => api.delete(`/feriados/${id}`, {});

  // ✅ elimina todos los registros del grupo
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
