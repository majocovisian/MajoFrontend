"use client";

import { useEffect, useState, useMemo } from "react";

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
  const token = localStorage.getItem('token');

  useEffect(() => {
    async function fetchEmployees() {
      try {
        setIsLoading(true);
        
        // Comprueba qué clave usa realmente tu aplicación en el localStorage
        const currentToken = localStorage.getItem('token') || localStorage.getItem('user');
        console.log("Token actual recuperado:", currentToken);

        const response = await fetch("http://localhost:3000/api/noticias/cumpleanos", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include", // Esto envía las cookies automáticamente al puerto 3000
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
  }, [token]);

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
        // Limpiamos la fecha si viene con hora "YYYY-MM-DDT00:00:00.000Z"
        const cleanDateStr = emp.fechaNacimiento.split("T")[0];
        const parts = cleanDateStr.split("-");

        let birthMonth = 0;
        let birthDay = 0;

        if (parts.length === 3) {
          // Formato YYYY-MM-DD
          birthMonth = parseInt(parts[1], 10);
          birthDay = parseInt(parts[2], 10);
        } else if (parts.length === 2) {
          // Formato MM-DD
          birthMonth = parseInt(parts[0], 10);
          birthDay = parseInt(parts[1], 10);
        }

        if (isNaN(birthMonth) || isNaN(birthDay) || birthMonth === 0 || birthDay === 0) {
          return null; // Descarta registros inválidos
        }

        // Crear la fecha del próximo cumpleaños en el año actual
        let nextBirthDate = new Date(currentYear, birthMonth - 1, birthDay, 0, 0, 0, 0);

        // Si la fecha ya pasó en el año actual, ajustar al año siguiente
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

        // Formatear foto evitando doble slash si emp.photo inicia con "/"
        const fullPhotoUrl = emp.photo 
          ? emp.photo.startsWith("http")
            ? emp.photo
            : `http://localhost:3000${emp.photo.startsWith("/") ? "" : "/"}${emp.photo}`
          : undefined;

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
