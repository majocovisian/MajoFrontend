"use client";

import { useEffect, useState, useMemo } from "react";
import { getAvatarUrl } from "@/lib/media";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api";

export interface EmployeeBirthday {
  id: string | number;
  nombre: string;
  apellidos?: string;
  area: string;
  photo?: string;
  fechaNacimiento: string;
}

export function useEmployeesBirthdays() {
  const [employees, setEmployees] = useState<EmployeeBirthday[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchEmployees() {
      try {
        setIsLoading(true);

        const response = await fetch(`${API_BASE_URL}/noticias/cumpleanos`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        });

        if (!response.ok) throw new Error(`Error fetching employees (${response.status})`);
        const data = await response.json();
        setEmployees(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error al obtener los cumpleaños de la base de datos:", error);
        setEmployees([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchEmployees();
  }, []);

  const processedBirthdays = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const currentYear = today.getFullYear();

    const monthNames = [
      "Enero",
      "Febrero",
      "Marzo",
      "Abril",
      "Mayo",
      "Junio",
      "Julio",
      "Agosto",
      "Septiembre",
      "Octubre",
      "Noviembre",
      "Diciembre",
    ];

    return employees
      .filter((emp) => Boolean(emp.fechaNacimiento))
      .map((emp) => {
        const cleanDateStr = String(emp.fechaNacimiento).split("T")[0];
        const parts = cleanDateStr.split("-");

        let birthMonth = 0;
        let birthDay = 0;

        if (parts.length === 3) {
          birthMonth = parseInt(parts[1], 10);
          birthDay = parseInt(parts[2], 10);
        }

        if (Number.isNaN(birthMonth) || Number.isNaN(birthDay) || birthMonth === 0 || birthDay === 0) {
          return null;
        }

        let nextBirthDate = new Date(currentYear, birthMonth - 1, birthDay, 0, 0, 0, 0);

        if (
          nextBirthDate.getMonth() < today.getMonth() ||
          (nextBirthDate.getMonth() === today.getMonth() && nextBirthDate.getDate() < today.getDate())
        ) {
          nextBirthDate.setFullYear(currentYear + 1);
        }

        const isToday =
          today.getMonth() + 1 === birthMonth &&
          today.getDate() === birthDay;

        const diffTime = nextBirthDate.getTime() - today.getTime();
        const diffDays = isToday ? 0 : Math.round(diffTime / (1000 * 60 * 60 * 24));

        const fullPhotoUrl = getAvatarUrl(emp.photo) ?? undefined;

        return {
          id: emp.id,
          name: `${emp.nombre} ${emp.apellidos || ""}`.trim(),
          area: emp.area || "General",
          photo: fullPhotoUrl,
          birthdayStr: `${birthDay} de ${monthNames[birthMonth - 1]}`,
          birthMonth,
          birthDay,
          diffDays,
          isToday,
          nextBirthDate,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => a.diffDays - b.diffDays);
  }, [employees]);

  return {
    birthdaysList: processedBirthdays,
    upcomingBirthdays: processedBirthdays.slice(0, 3),
    isLoading,
  };
}
