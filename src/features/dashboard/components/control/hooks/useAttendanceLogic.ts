// src/features/dashboard/components/control/hooks/useAttendanceLogic.ts
"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { dashboardService } from "@/features/dashboard/services/dashboardService";
import type { EmployeeData } from "@/types/dashboard.types";
import { MESES } from "@/features/dashboard/constants/dashboard.constants";

export function useAttendanceLogic() {
  // --- ESTADO GLOBAL ---
  const [employeeDb, setEmployeeDb] = useState<Record<string, EmployeeData>>(
    {},
  );
  const [selectedEmployee, setSelectedEmployee] =
    useState<string>("Keneth David");
  const [userRole] = useState<string>("empleado");
  const [timeFilter] = useState("semana");

  // Fechas estáticas (se pueden conectar a state luego si es necesario)
  const anio = "2026";
  const mes = "7";
  const dia = "";
  const [viewingPrevMonth, setViewingPrevMonth] = useState(false);

  // --- UTILIDADES DE TIEMPO (Memoizadas para rendimiento) ---
  const convertirA24h = useCallback((hora12h: string): string => {
    if (!hora12h || hora12h === "--:--") return "--:--";
    const [time, period] = hora12h.split(" ");
    const [hours, minutes] = time.split(":").map(Number);
    let hour24 = hours;
    if (period === "PM" && hours !== 12) hour24 += 12;
    if (period === "AM" && hours === 12) hour24 = 0;
    return `${String(hour24).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  }, []);

  const formatTimeHMS = useCallback((totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }, []);

  const formatTimeMS = useCallback((totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${String(secs).padStart(2, "0")}`;
  }, []);

  const formatBanoTime = Callback((totalSeconds: number): string => {
    const isNegative = totalSeconds < 0;
    const absSeconds = Math.abs(totalSeconds);
    const mins = Math.floor(absSeconds / 60);
    const secs = absSeconds % 60;
    if (isNegative)
      return `-${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }, []);

  const calcularDiferenciaHoras = useCallback(
    (inicio: string, fin: string): string => {
      if (!inicio || inicio === "--:--") return "00:00";
      const parse = (t: string) => {
        const [time, period] = t.split(" ");
        const [h, m] = time.split(":").map(Number);
        let hour = h;
        if (period === "PM" && h !== 12) hour += 12;
        if (period === "AM" && h === 12) hour = 0;
        return hour * 3600 + m * 60;
      };
      const startSec = parse(inicio);
      const now = new Date();
      const endSec =
        fin && fin !== "--:--"
          ? parse(fin)
          : now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
      let diff = endSec - startSec;
      if (diff < 0) diff += 24 * 3600;
      return formatTimeHMS(diff);
    },
    [formatTimeHMS],
  );

  const calcularHorasExtras = useCallback(
    (horasLaboralesStr: string): string => {
      const parts = horasLaboralesStr.split(":").map(Number);
      const totalSegundos = parts[0] * 3600 + parts[1] * 60 + parts[2];
      const ochoHoras = 8 * 3600;
      if (totalSegundos > ochoHoras)
        return formatTimeHMS(totalSegundos - ochoHoras);
      return "00:00";
    },
    [formatTimeHMS],
  );

  const calcularHoraRetorno = useCallback(
    (horaInicio: string, minutosDuracion: number): string => {
      if (!horaInicio || horaInicio === "--:--") return "--:--";
      const [time, period] = horaInicio.split(" ");
      const [hours, minutes, seconds] = time.split(":").map(Number);
      let hour24 = hours;
      if (period === "PM" && hours !== 12) hour24 += 12;
      if (period === "AM" && hours === 12) hour24 = 0;
      const fecha = new Date();
      fecha.setHours(hour24, minutes + minutosDuracion, seconds || 0);
      return fecha.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    },
    [],
  );

  // --- LÓGICA DE ESTADO Y TIMERS ---
  const saveEmployeeFields = useCallback(
    (fields: Partial<EmployeeData>) => {
      setEmployeeDb((prev) => {
        const updated = {
          ...prev,
          [selectedEmployee]: {
            ...(prev[selectedEmployee] ||
              dashboardService.getInitialEmployeeDb()["Keneth David"]),
            ...fields,
          },
        };
        if (typeof window !== "undefined")
          localStorage.setItem("majo_attendance_db", JSON.stringify(updated));
        return updated;
      });
    },
    [selectedEmployee],
  );

  const handleMarkAction = useCallback(
    (action: string) => {
      const timeString = new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });
      const todayKey = new Date().toISOString().split("T")[0];

      // Obtener datos actuales del empleado seleccionado
      const currentEmp =
        employeeDb[selectedEmployee] ||
        dashboardService.getInitialEmployeeDb()["Keneth David"];
      const shiftState = currentEmp?.shiftState || "NOT_STARTED";

      let newState = shiftState;
      const newReg = { ...(currentEmp?.registeredTimes || {}) };
      const newCalendar = [...(currentEmp?.calendar || [])];

      if (action === "entrada") {
        newState = "WORKING";
        newReg.entrada = timeString;
        newReg.salida = "--:--";
        newReg.breakInicio = "--:--";
        newReg.breakFin = "--:--";
        newReg.almuerzoInicio = "--:--";
        newReg.almuerzoFin = "--:--";
        newReg.bañoInicio = "--:--";
        newReg.bañoFin = "--:--";

        const diaActual = new Date().getDate();
        const exists = newCalendar.some(
          (c) => c.dia === diaActual && c.mes === mes && c.anio === anio,
        );
        if (!exists) {
          newCalendar.push({
            dia: diaActual,
            valor: "Puntual",
            tipo: "asistencia",
            mes: mes,
            anio: anio,
          });
        }
      } else if (action === "salida") {
        newState = "ENDED";
        newReg.salida = timeString;
      } else if (action === "break_start") {
        newState = "BREAK";
        newReg.breakInicio = timeString;
      } else if (action === "break_fin") {
        newState = "WORKING";
        newReg.breakFin = timeString;
      } else if (action === "almuerzo_start") {
        newState = "LUNCH";
        newReg.almuerzoInicio = timeString;
      } else if (action === "almuerzo_fin") {
        newState = "WORKING";
        newReg.almuerzoFin = timeString;
      } else if (action === "baño_start") {
        newState = "BATH";
        newReg.bañoInicio = timeString;
      } else if (action === "baño_fin") {
        newState = "WORKING";
        newReg.bañoFin = timeString;
      }

      const workingStartTimeVal = [
        "entrada",
        "break_fin",
        "almuerzo_fin",
        "baño_fin",
      ].includes(action)
        ? Date.now()
        : ["break_start", "almuerzo_start", "baño_start", "salida"].includes(
              action,
            )
          ? 0
          : currentEmp.workingStartTime;

      const breakStartTimeVal = ["break_start", "almuerzo_start"].includes(
        action,
      )
        ? Date.now()
        : ["break_fin", "almuerzo_fin"].includes(action)
          ? 0
          : currentEmp.breakStartTime;

      const bathStartTimeVal =
        action === "baño_start"
          ? Date.now()
          : action === "baño_fin"
            ? 0
            : currentEmp.bathStartTime;

      saveEmployeeFields({
        shiftState: newState,
        registeredTimes: newReg,
        calendar: newCalendar,
        breakStartTime: breakStartTimeVal,
        bathStartTime: bathStartTimeVal,
        workingStartTime: workingStartTimeVal,
        overtimeStartTime: 0,
        workingSeconds: action === "entrada" ? 0 : currentEmp.workingSeconds,
        breakSeconds: action === "entrada" ? 0 : currentEmp.breakSeconds,
        lunchSeconds: action === "entrada" ? 0 : currentEmp.lunchSeconds,
        bathSeconds: action === "entrada" ? 0 : currentEmp.bathSeconds,
        overtimeSeconds: action === "entrada" ? 0 : currentEmp.overtimeSeconds,
        breakLunchSeconds:
          action === "entrada" ? 0 : currentEmp.breakLunchSeconds,
        lastEntryDate:
          action === "entrada" ? todayKey : currentEmp.lastEntryDate,
      });
    },
    [employeeDb, selectedEmployee, mes, anio, saveEmployeeFields],
  );

  // Efecto para Timer Global (1 segundo)
  useEffect(() => {
    const timer = setInterval(() => {
      setEmployeeDb((prev) => {
        let changed = false;
        const updated = { ...prev };
        const nowTime = new Date();
        const isPastThreePM = nowTime.getHours() >= 15;

        Object.keys(updated).forEach((empName) => {
          const data = updated[empName];

          // Lógica especial para BAÑO: Cuenta regresiva desde 20 min
          if (data.shiftState === "BATH") {
            if (
              !data.bathStartTime ||
              data.bathSeconds === undefined ||
              data.bathSeconds === 0
            ) {
              data.bathSeconds = 1200; // 20 minutos en segundos
              data.bathStartTime = Date.now();
            } else {
              data.bathSeconds -= 1;
            }
            changed = true;
          }

          // Lógica normal para WORKING
          if (data.shiftState === "WORKING") {
            data.workingSeconds = (data.workingSeconds || 0) + 1;
            changed = true;
          }

          // Lógica normal para BREAK/LUNCH
          if (data.shiftState === "BREAK" || data.shiftState === "LUNCH") {
            if (data.shiftState === "BREAK")
              data.breakSeconds = (data.breakSeconds || 0) + 1;
            if (data.shiftState === "LUNCH")
              data.lunchSeconds = (data.lunchSeconds || 0) + 1;
            data.breakLunchSeconds = (data.breakLunchSeconds || 0) + 1;
            changed = true;
          }

          // Overtime logic
          if (
            ["WORKING", "BREAK", "LUNCH", "BATH"].includes(data.shiftState) &&
            isPastThreePM
          ) {
            data.overtimeSeconds = (data.overtimeSeconds || 0) + 1;
            changed = true;
          }
        });

        if (changed && typeof window !== "undefined") {
          localStorage.setItem("majo_attendance_db", JSON.stringify(updated));
        }
        return changed ? updated : prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Efecto para resetear al cerrar sesión
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (typeof window !== "undefined") {
        const currentDb = localStorage.getItem("majo_attendance_db");
        if (currentDb) {
          const parsed = JSON.parse(currentDb);
          const updated = { ...parsed };
          Object.keys(updated).forEach((emp) => {
            updated[emp] = {
              ...updated[emp],
              shiftState: "NOT_STARTED",
              registeredTimes: {
                entrada: "--:--",
                salida: "--:--",
                breakInicio: "--:--",
                breakFin: "--:--",
                almuerzoInicio: "--:--",
                almuerzoFin: "--:--",
                bañoInicio: "--:--",
                bañoFin: "--:--",
              },
              workingSeconds: 0,
              breakSeconds: 0,
              lunchSeconds: 0,
              bathSeconds: 0,
              overtimeSeconds: 0,
              breakLunchSeconds: 0,
              workingStartTime: 0,
              breakStartTime: 0,
              bathStartTime: 0,
            };
          });
          localStorage.setItem("majo_attendance_db", JSON.stringify(updated));
        }
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  // Auto-restrict employee selection to self
  useEffect(() => {
    if (userRole === "empleado") setSelectedEmployee("Keneth David");
    else if (userRole === "supervisor") setSelectedEmployee("Ana Torres");
  }, [userRole]);

  // --- DATOS DERIVADOS ---
  const empData =
    employeeDb[selectedEmployee] ||
    dashboardService.getInitialEmployeeDb()["Keneth David"];
  const shiftState = empData?.shiftState || "NOT_STARTED";

  const displayedMes = useMemo(
    () =>
      !viewingPrevMonth
        ? mes
        : Number(mes) - 1 < 1
          ? "12"
          : String(Number(mes) - 1),
    [mes, viewingPrevMonth],
  );
  const displayedAnio = useMemo(
    () =>
      !viewingPrevMonth
        ? anio
        : Number(mes) - 1 < 1
          ? String(Number(anio) - 1)
          : anio,
    [mes, anio, viewingPrevMonth],
  );

  const daysInMonth = useMemo(
    () => new Date(Number(displayedAnio), Number(displayedMes), 0).getDate(),
    [displayedAnio, displayedMes],
  );
  const firstWeekday = useMemo(
    () => new Date(Number(displayedAnio), Number(displayedMes) - 1, 1).getDay(),
    [displayedAnio, displayedMes],
  );
  const monthLabel =
    MESES.find((item) => item.value === displayedMes)?.label ?? "Mes";

  const filteredCalendarData = useMemo(() => {
    const currentCalendar = employeeDb[selectedEmployee]?.calendar || [];
    return currentCalendar.filter(
      (item: any) => item.mes === displayedMes && item.anio === displayedAnio,
    );
  }, [displayedMes, displayedAnio, selectedEmployee, employeeDb]);

  const getMetricsValue = useCallback(
    (metricType: string): string => {
      const isStarted = shiftState !== "NOT_STARTED";
      const puntualidadBase = isStarted ? 1 : 0;
      const asistenciasBase = puntualidadBase; // Sin tardanza base aún

      if (metricType === "Asistencias") {
        if (timeFilter === "dia" || timeFilter === "semana")
          return String(asistenciasBase);
        return String(
          Number(empData.metrics.tardanzas) +
            Number(empData.metrics.puntualidad),
        );
      }
      if (metricType === "Puntualidad") {
        if (timeFilter === "dia" || timeFilter === "semana")
          return String(puntualidadBase);
        return empData.metrics.puntualidad;
      }
      if (metricType === "Tardanza") {
        if (timeFilter === "dia" || timeFilter === "semana") return "0";
        return empData.metrics.tardanzas;
      }
      if (metricType === "Faltas") {
        if (timeFilter === "dia" || timeFilter === "semana") return "0";
        return empData.metrics.faltas;
      }
      if (metricType === "Tiempo Tardanza") return "00:00";

      if (metricType === "Exceso de Baño") {
        if (shiftState === "BATH" && empData.bathSeconds < 0)
          return formatBanoTime(empData.bathSeconds);
        if (empData.bathSeconds < 0 && shiftState !== "BATH")
          return formatBanoTime(empData.bathSeconds);
        if (timeFilter === "dia") return "00:00";
        if (timeFilter === "semana")
          return formatTimeMS(
            empData.bathSeconds > 0 ? 0 : Math.abs(empData.bathSeconds),
          );
        return empData.metrics.excesoBano;
      }

      if (metricType === "Horas Laborales Mes") {
        if (shiftState === "ENDED")
          return calcularDiferenciaHoras(
            empData.registeredTimes.entrada,
            empData.registeredTimes.salida,
          ).slice(0, 5);
        if (["WORKING", "BREAK", "LUNCH", "BATH"].includes(shiftState))
          return formatTimeHMS(empData.workingSeconds || 0).slice(0, 5);
        return "00:00";
      }

      if (metricType === "Horas Extras Mes") {
        if (timeFilter !== "dia") return "00:00";
        const horasLab = calcularDiferenciaHoras(
          empData.registeredTimes.entrada,
          empData.registeredTimes.salida,
        );
        return calcularHorasExtras(horasLab).slice(0, 5);
      }

      return "";
    },
    [
      empData,
      shiftState,
      timeFilter,
      formatTimeHMS,
      formatTimeMS,
      formatBanoTime,
      calcularDiferenciaHoras,
      calcularHorasExtras,
    ],
  );

  return {
    // Estado
    employeeDb,
    setEmployeeDb,
    selectedEmployee,
    setSelectedEmployee,
    userRole,
    viewingPrevMonth,
    setViewingPrevMonth,
    anio,
    mes,
    dia,
    timeFilter,
    // Datos calculados
    empData,
    shiftState,
    displayedMes,
    displayedAnio,
    daysInMonth,
    firstWeekday,
    monthLabel,
    filteredCalendarData,
    // Acciones
    handleMarkAction,
    saveEmployeeFields,
    // Utilidades expuestas para UI
    convertirA24h,
    formatTimeHMS,
    formatTimeMS,
    formatBanoTime,
    calcularDiferenciaHoras,
    calcularHorasExtras,
    calcularHoraRetorno,
    getMetricsValue,
  };
}

export type UseAttendanceLogicReturn = ReturnType<typeof useAttendanceLogic>;
