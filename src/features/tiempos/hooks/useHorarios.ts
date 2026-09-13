"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { getSocketHorarios } from "@/lib/socket";
import { API_BASE_URL } from "@/lib/config"; // ✅ NUEVO: Importamos la URL centralizada

export interface HorarioDia {
  id?: string;
  dia_semana: number;
  es_laborable: boolean;
  hora_entrada?: string | null;
  hora_salida?: string | null;
}

export interface Horario {
  id: string;
  nombre: string;
  hora_entrada: string;
  hora_salida: string;
  estado: string;
  horario_dias: HorarioDia[];
}

// ✅ Usamos API_BASE_URL importado en lugar del hardcodeo
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export function useHorarios() {
  const [horarios, setHorarios] = useState<Horario[]>([]);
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
        const { data } = await api.get("/horarios");
        if (activo) setHorarios(data);
      } finally {
        if (activo) setCargando(false);
      }
    })();

    // tiempo real: merge sin refetch → sin parpadeo
    const s = getSocketHorarios();
    const onCambio = ({ tipo, horario }: any) => {
      setHorarios((prev) => {
        if (tipo === "eliminado") {
          return prev.filter((p) => String(p.id) !== String(horario.id));
        }
        const existe = prev.some((p) => String(p.id) === String(horario.id));
        return existe
          ? prev.map((p) => (String(p.id) === String(horario.id) ? horario : p))
          : [horario, ...prev];
      });
      if (tipo !== "eliminado") marcarFlash(String(horario.id));
    };

    s?.on("horarios:actualizado", onCambio);
    return () => {
      activo = false;
      s?.off("horarios:actualizado", onCambio);
    };
  }, []);

  const crear = async (payload: any) => {
    const r = await api.post("/horarios", payload);
    return r.data;
  };

  const actualizar = async (id: string, payload: any) => {
    const r = await api.put(`/horarios/${id}`, payload);
    return r.data;
  };

  const toggleEstado = async (id: string) => {
    const r = await api.put(`/horarios/${id}/toggle-estado`);
    return r.data;
  };

  const eliminar = async (id: string) => {
    const r = await api.delete(`/horarios/${id}`);
    return r.data;
  };

  return { horarios, cargando, flashId, crear, actualizar, toggleEstado, eliminar };
}