"use client";

import { useState, useEffect } from "react";

export function useClock(updateInterval: number = 1000) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), updateInterval);
    return () => clearInterval(clock);
  }, [updateInterval]);

  const formattedTime = currentTime.toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).replace('a. m.', 'AM').replace('p. m.', 'PM');
  const formattedTimeWithoutSeconds = currentTime.toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).replace('a. m.', 'AM').replace('p. m.', 'PM');
  const formattedDate = currentTime.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return {
    currentTime,
    formattedTime,
    formattedTimeWithoutSeconds,
    formattedDate,
  };
}
