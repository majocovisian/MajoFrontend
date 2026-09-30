"use client";
import { useEffect, useState, useMemo } from "react";
import { getAvatarUrl } from "@/lib/media";

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "/api";

export interface EmployeeBirthday {
  id: string | number;
  name: string;
  area: string;
  photo?: string | null;
  birthdayStr: string;
  birthMonth: number;
  birthDay: number;
  diffDays: number;
}

export function useEmployeesBirthdays() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchEmployees() {
      try {
        setIsLoading(true);
        const response = await fetch(`${API_URL}/noticias/cumpleanos`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        });
        if (!response.ok) throw new Error("Error fetching employees");
        const data = await response.json();
        setEmployees(data);
      } catch (error) {
        console.error("Error al obtener los cumpleaños de la base de datos:", error);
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
      "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
      "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];

    return employees
      .filter((emp) => Boolean(emp.fechaNacimiento))
      .map((emp) => {
        const cleanDateStr = emp.fechaNacimiento.split("T")[0];
        const parts = cleanDateStr.split("-");
        let birthMonth = 0;
        let birthDay = 0;

        if (parts.length === 3) {
          birthMonth = parseInt(parts[1], 10);
          birthDay = parseInt(parts[2], 10);
        } else if (parts.length === 2) {
          birthMonth = parseInt(parts[0], 10);
          birthDay = parseInt(parts[1], 10);
        }

        if (isNaN(birthMonth) || isNaN(birthDay) || birthMonth === 0 || birthDay === 0) {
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

        const fullPhotoUrl = emp.photo
          ? emp.photo.startsWith("http")
            ? emp.photo
            : getAvatarUrl(emp.photo) ?? undefined
          : undefined;

        return {
          id: emp.id,
          name: `${emp.nombre} ${emp.apellidos || ""}`.trim(),
          area: "General",
          photo: fullPhotoUrl,
          birthdayStr: `${birthDay} de ${monthNames[birthMonth - 1]}`,
          birthMonth,
          birthDay,
          diffDays,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => a.diffDays - b.diffDays);
  }, [employees]);

  // Cumpleaños que quedan en el año actual (hoy incluido). Los ya pasados
  // no se muestran; la lista se reinicia sola el 1 de enero.
  const yearBirthdays = useMemo(() => {
    const today = new Date();
    const month = today.getMonth() + 1;
    const day = today.getDate();
    return processedBirthdays
      .filter(
        (b) => b.birthMonth > month || (b.birthMonth === month && b.birthDay >= day),
      )
      .sort((a, b) => a.birthMonth - b.birthMonth || a.birthDay - b.birthDay);
  }, [processedBirthdays]);

  return {
    birthdaysList: processedBirthdays,
    yearBirthdays,
    upcomingBirthdays: processedBirthdays.slice(0, 5),
    isLoading,
  };
}