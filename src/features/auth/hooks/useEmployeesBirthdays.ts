"use client";

import { useState, useEffect } from "react";
import { API_BASE_URL, BACKEND_URL } from "@/lib/config";

export interface EmpleadoCumpleanos {
  id: number | string;
  name: string;
  area: string;
  birthdayStr: string;
  diffDays: number;
  photo?: string | null;
}

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
];

export function useEmployeesBirthdays() {
  const [birthdaysList, setBirthdaysList] = useState<EmpleadoCumpleanos[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchBirthdays() {
      try {
        setIsLoading(true);

        const res = await fetch(`${API_BASE_URL}/noticias/cumpleanos`);
        if (!res.ok) throw new Error(`Status ${res.status}`);

        const rawData = await res.json();
        const dataArray = Array.isArray(rawData) ? rawData : [];

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();

        const processedItems: (EmpleadoCumpleanos & { targetMonth: number })[] = [];

        dataArray.forEach((item: any) => {
          const rawDate = item.fechaNacimiento || item.birthdayStr || item.birthdate;
          if (!rawDate) return;

          const dateParts = rawDate.split("T")[0].split("-");
          if (dateParts.length < 3) return;

          const birthMonth = parseInt(dateParts[1], 10) - 1;
          const birthDay = parseInt(dateParts[2], 10);

          let nextBirthday = new Date(currentYear, birthMonth, birthDay);
          if (nextBirthday < today) {
            nextBirthday.setFullYear(currentYear + 1);
          }

          const diffTime = nextBirthday.getTime() - today.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          const formattedDay = birthDay.toString().padStart(2, "0");
          const formattedMonth = MESES[birthMonth];
          const birthdayStr = `${formattedDay} de ${formattedMonth}`;

          let photoUrl: string | null = null;
          const rawPhoto = item.photo || item.foto;
          if (rawPhoto) {
            photoUrl = rawPhoto.startsWith("http") ? rawPhoto : `${BACKEND_URL}${rawPhoto}`;
          }

          const fullName = item.name || `${item.nombres || ""} ${item.apellidos || ""}`.trim() || "Sin Nombre";

          processedItems.push({
            id: item.id || item.idEmpleado || Math.random(),
            name: fullName,
            area: item.area?.nombre || item.area || "General",
            birthdayStr,
            diffDays,
            photo: photoUrl,
            targetMonth: birthMonth,
          });
        });

        let filtered = processedItems.filter((item) => item.targetMonth === currentMonth);

        if (filtered.length === 0) {
          const nextMonth = (currentMonth + 1) % 12;
          filtered = processedItems.filter((item) => item.targetMonth === nextMonth);
        }

        filtered.sort((a, b) => a.diffDays - b.diffDays);

        setBirthdaysList(filtered);
      } catch (err) {
        console.warn("No se pudieron cargar los cumpleaños:", err);
        setBirthdaysList([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchBirthdays();
  }, []);

  return {
    birthdaysList,
    isLoading,
  };
}