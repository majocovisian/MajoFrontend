// src/hooks/use-clock.ts
"use client";

import { useState, useEffect } from "react";

interface UseClockOptions {
  locale?: string;
}

interface UseClock {
  formattedTime: string;
  formattedDate: string;
}

// ✅ Reloj siempre en hora de Perú (America/Lima), sin importar la zona horaria
// del sistema/navegador del usuario. `locale` solo controla el idioma/formato.
const PERU_TZ = "America/Lima";

export function useClock({ locale = "es-PE" }: UseClockOptions = {}): UseClock {
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString(locale, {
    timeZone: PERU_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).replace('a. m.', 'AM').replace('p. m.', 'PM');

  const formattedDate = currentTime.toLocaleDateString(locale, {
    timeZone: PERU_TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return { formattedTime, formattedDate };
}
