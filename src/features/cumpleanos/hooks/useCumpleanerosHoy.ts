"use client";

import { useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/config";
import { getAvatarUrl } from "@/lib/media";

export interface CumpleaneroHoy {
  id: string;
  nombre: string;
  apellidos: string;
  nombreCompleto: string;
  edad: number;
  photo: string | null;
}

export function useCumpleanerosHoy(enabled: boolean) {
  const [cumpleaneros, setCumpleaneros] = useState<CumpleaneroHoy[]>([]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    async function fetchCumpleaneros() {
      try {
        const res = await fetch(`${API_BASE_URL}/noticias/cumpleanos`);
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const raw = await res.json();
        const data: any[] = Array.isArray(raw) ? raw : [];

        const hoy = new Date();
        const hoyDia = hoy.getDate();
        const hoyMes = hoy.getMonth() + 1;
        const hoyAnio = hoy.getFullYear();

        const resultado: CumpleaneroHoy[] = [];

        data.forEach((item) => {
          const fecha: string | undefined = item.fechaNacimiento;
          if (!fecha) return;
          const partes = fecha.split("T")[0].split("-");
          if (partes.length < 3) return;
          const anio = parseInt(partes[0], 10);
          const mes = parseInt(partes[1], 10);
          const dia = parseInt(partes[2], 10);
          if (mes !== hoyMes || dia !== hoyDia) return;

          const edadCalculada = hoyAnio - anio;
          const edad = Number.isFinite(edadCalculada) && edadCalculada > 0 ? edadCalculada : 0;

          const nombre = String(item.nombre ?? "").trim();
          const apellidos = String(item.apellidos ?? "").trim();

          resultado.push({
            id: String(item.id),
            nombre,
            apellidos,
            nombreCompleto: `${nombre} ${apellidos}`.trim() || "Compañero",
            edad,
            photo: getAvatarUrl(item.photo),
          });
        });

        if (!cancelled) setCumpleaneros(resultado);
      } catch {
        if (!cancelled) setCumpleaneros([]);
      }
    }

    fetchCumpleaneros();
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return { cumpleaneros };
}
