"use client";

import { useState, useEffect } from "react";

interface BanoUsageRecord {
  id: string;
  banoId: string;
  banoNombre: string;
  usuario: string;
  horaEntrada: string;
  horaSalida?: string;
  duracion?: number; // en segundos
  timestamp: number;
}

interface UseBanoTimerReturn {
  isInBano: boolean;
  activeBano: BanoUsageRecord | null;
  duracion: number;
  formatDuracion: string;
  startBanoUsage: (banoId: string, banoNombre: string, usuario: string) => void;
  endBanoUsage: () => BanoUsageRecord | null;
  getAllRecords: () => BanoUsageRecord[];
  formatTime: (seconds: number) => string;
}

const STORAGE_KEY = "majo_bano_usage_records";
const ACTIVE_BANO_KEY = "majo_active_bano";

export function useBanoTimer(): UseBanoTimerReturn {
  const [isInBano, setIsInBano] = useState(false);
  const [activeBano, setActiveBano] = useState<BanoUsageRecord | null>(null);
  const [duracion, setDuracion] = useState(0);

  // Cargar datos del localStorage al montar
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedActive = localStorage.getItem(ACTIVE_BANO_KEY);
      if (savedActive) {
        try {
          const parsed = JSON.parse(savedActive);
          setActiveBano(parsed);
          setIsInBano(true);
          setDuracion(0);
        } catch (e) {
          console.error("Error loading active bano:", e);
        }
      }
    }
  }, []);

  // Cronómetro activo
  useEffect(() => {
    if (!isInBano) return;

    const interval = setInterval(() => {
      setDuracion((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isInBano]);

  const formatTime = (seconds: number): string => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const startBanoUsage = (banoId: string, banoNombre: string, usuario: string) => {
    const now = new Date();
    const record: BanoUsageRecord = {
      id: `BANO-${Date.now()}`,
      banoId,
      banoNombre,
      usuario,
      horaEntrada: now.toLocaleTimeString("es-ES"),
      timestamp: Date.now(),
    };

    setActiveBano(record);
    setIsInBano(true);
    setDuracion(0);

    if (typeof window !== "undefined") {
      localStorage.setItem(ACTIVE_BANO_KEY, JSON.stringify(record));
    }
  };

  const endBanoUsage = (): BanoUsageRecord | null => {
    if (!activeBano) return null;

    const now = new Date();
    const recordCompleto: BanoUsageRecord = {
      ...activeBano,
      horaSalida: now.toLocaleTimeString("es-ES"),
      duracion,
    };

    // Guardar en historial
    if (typeof window !== "undefined") {
      const existingRecords = localStorage.getItem(STORAGE_KEY);
      let records: BanoUsageRecord[] = [];

      try {
        records = existingRecords ? JSON.parse(existingRecords) : [];
      } catch (e) {
        console.error("Error parsing records:", e);
      }

      records.push(recordCompleto);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      localStorage.removeItem(ACTIVE_BANO_KEY);
    }

    setActiveBano(null);
    setIsInBano(false);
    setDuracion(0);

    return recordCompleto;
  };

  const getAllRecords = (): BanoUsageRecord[] => {
    if (typeof window === "undefined") return [];

    const saved = localStorage.getItem(STORAGE_KEY);
    try {
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Error loading records:", e);
      return [];
    }
  };

  return {
    isInBano,
    activeBano,
    duracion,
    formatDuracion: formatTime(duracion),
    startBanoUsage,
    endBanoUsage,
    getAllRecords,
    formatTime,
  };
}
