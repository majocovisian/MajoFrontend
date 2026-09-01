"use client";

import { useEffect, useState } from "react";

export interface Holiday {
  date: string;
  localName: string;
  name: string;
  countryCode: string;
  fixed: boolean;
  global: boolean;
  counties: string[] | null;
  launchYear: number | null;
  types: string[];
}

export function useSpainHolidays() {
  const [todayHoliday, setTodayHoliday] = useState<Holiday | null>(null);
  const [nextHoliday, setNextHoliday] = useState<Holiday | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchHolidays() {
      try {
        setIsLoading(true);
        const currentYear = new Date().getFullYear();
        const response = await fetch(
          `https://date.nager.at/api/v3/PublicHolidays/${currentYear}/ES`
        );

        if (!response.ok) throw new Error("Error al obtener festivos");

        const holidays: Holiday[] = await response.json();
        const todayStr = new Date().toISOString().split("T")[0];

        // 1. Verificar si hoy es feriado
        const holidayToday = holidays.find((h) => h.date === todayStr);
        setTodayHoliday(holidayToday || null);

        // 2. Buscar el próximo feriado laboral a partir de hoy
        const upcoming = holidays
          .filter((h) => h.date >= todayStr)
          .sort((a, b) => a.date.localeCompare(b.date));

        // Si hoy es festivo, el próximo festivo será el siguiente de la lista
        if (holidayToday && upcoming.length > 1) {
          setNextHoliday(upcoming[1]);
        } else if (upcoming.length > 0) {
          setNextHoliday(upcoming[0]);
        }
      } catch (error) {
        console.error("Error cargando feriados de España:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchHolidays();
  }, []);

  // Función helper para formatear fechas en español (ej: "Miércoles, 12 de Octubre")
  const formatHolidayDate = (dateStr: string) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString("es-ES", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  };

  return {
    todayHoliday,
    nextHoliday,
    isLoading,
    formatHolidayDate,
  };
}