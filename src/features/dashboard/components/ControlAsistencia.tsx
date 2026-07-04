"use client";
import { useState, useEffect, useMemo } from "react";
import { useClock } from "@/features/dashboard/hooks/useClock";
import {
  Users,
  Clock,
  XCircle,
  FileText,
  Receipt,
  Award,
  LogIn,
  CheckCircle2,
  HelpCircle,
  LogOut,
  Coffee,
  Utensils,
  Smile,
  Trash2,
  Plus,
  Download,
  Send,
  UploadCloud,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { BanosModal } from "@/features/banos/components/BanosModal";
import { useBanoTimer } from "@/features/banos/hooks/useBanoTimer";
import { banosMock } from "@/mocks/banos.mock";
import type { Bano } from "@/types/bano.types";

import { dashboardService } from "../services/dashboardService";
import {
  EmployeeData,
  DocumentInfo,
  ReceiptInfo,
} from "@/types/dashboard.types";
import { MESES } from "../constants/dashboard.constants";

export function ControlAsistencia() {
  const { currentTime } = useClock();
  const [anio] = useState("2026");
  const [mes] = useState("7");
  const [dia] = useState("");

  // Master unified role & selection states
  const [userRole] = useState<string>("empleado");
  const [selectedEmployee, setSelectedEmployee] =
    useState<string>("Keneth David");
  const [employeeDb, setEmployeeDb] = useState<Record<string, EmployeeData>>(
    {},
  );
  const [timeFilter] = useState("semana");

  const { activeBano, startBanoUsage, endBanoUsage } = useBanoTimer();
  const [banosModalOpen, setBanosModalOpen] = useState(false);
  const [banos, setBanos] = useState<Bano[]>(banosMock);

  // Modals visibility states
  const [showDocsModal, setShowDocsModal] = useState(false);
  const [showReceiptsModal, setShowReceiptsModal] = useState(false);

  const [documentsList, setDocumentsList] = useState<DocumentInfo[]>([]);
  const [receiptsList, setReceiptsList] = useState<ReceiptInfo[]>([]);

  // Previous month toggle
  const [viewingPrevMonth, setViewingPrevMonth] = useState(false);

  // Day detail modal
  const [selectedDayInfo, setSelectedDayInfo] = useState<{
    day: number;
    mes: string;
    anio: string;
  } | null>(null);

  // Document upload form state
  const [newDocName, setNewDocName] = useState("");
  const [newDocCategory, setNewDocCategory] = useState("Otros");

  // Receipt submission form state
  const [receiptMonth, setReceiptMonth] = useState("10");
  const [receiptNumber, setReceiptNumber] = useState("");
  const [receiptAmount, setReceiptAmount] = useState("");

  //Convertir hora 12h a 24h
  const convertirA24h = (hora12h: string): string => {
    if (!hora12h || hora12h === "--:--") return "--:--";

    const [time, period] = hora12h.split(" ");
    const [hours, minutes] = time.split(":").map(Number);

    let hour24 = hours;
    if (period === "PM" && hours !== 12) hour24 += 12;
    if (period === "AM" && hours === 12) hour24 = 0;

    return `${String(hour24).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  };

  // Calcular diferencia entre dos horas (formato 12h AM/PM)
  const calcularDiferenciaHoras = (inicio: string, fin: string): string => {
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
  };

  //  Calcular horas extras (más de 8 horas)
  const calcularHorasExtras = (horasLaboralesStr: string): string => {
    const parts = horasLaboralesStr.split(":").map(Number);
    const totalSegundos = parts[0] * 3600 + parts[1] * 60 + parts[2];
    const ochoHoras = 8 * 3600;

    if (totalSegundos > ochoHoras) {
      return formatTimeHMS(totalSegundos - ochoHoras);
    }
    return "00:00";
  };

  //Formatear tiempo de baño (positivo o negativo)
  const formatBanoTime = (totalSeconds: number): string => {
    const isNegative = totalSeconds < 0;
    const absSeconds = Math.abs(totalSeconds);
    const mins = Math.floor(absSeconds / 60);
    const secs = absSeconds % 60;

    if (isNegative) {
      return `-${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Compute the displayed month (current or previous)
  const displayedMes = useMemo(() => {
    if (!viewingPrevMonth) return mes;
    const prev = Number(mes) - 1;
    return prev < 1 ? "12" : String(prev);
  }, [mes, viewingPrevMonth]);

  const displayedAnio = useMemo(() => {
    if (!viewingPrevMonth) return anio;
    return Number(mes) - 1 < 1 ? String(Number(anio) - 1) : anio;
  }, [mes, anio, viewingPrevMonth]);

  //  DEFINICIÓN LOCAL DE LA FUNCIÓN PARA EVITAR ERRORES DE REFERENCIA
  const getDaysInMonthLocal = (year: number, month: number) =>
    new Date(year, month, 0).getDate();

  const monthLabel =
    MESES.find((item) => item.value === displayedMes)?.label ?? "Octubre";

  // Usar la función local definida arriba
  const daysInMonth = getDaysInMonthLocal(
    Number(displayedAnio),
    Number(displayedMes),
  );

  const firstWeekday = new Date(
    Number(displayedAnio),
    Number(displayedMes) - 1,
    1,
  ).getDay();

  // 🆕 NUEVO: Resetear estado al cerrar sesión
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (typeof window !== "undefined") {
        const currentDb = localStorage.getItem("majo_attendance_db");
        if (currentDb) {
          const parsed = JSON.parse(currentDb);
          const updated = { ...parsed };

          // Resetear todos los empleados a NOT_STARTED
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

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  // Auto-restrict employee selection to self
  useEffect(() => {
    if (userRole === "empleado") {
      setSelectedEmployee("Keneth David");
    } else if (userRole === "supervisor") {
      setSelectedEmployee("Ana Torres");
    }
  }, [userRole]);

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
            // Si es el primer segundo de baño, inicializar a 20 minutos (1200 seg)
            if (
              !data.bathStartTime ||
              data.bathSeconds === undefined ||
              data.bathSeconds === 0
            ) {
              data.bathSeconds = 1200; // 20 minutos en segundos
              data.bathStartTime = Date.now();
            } else {
              // Restar 1 segundo por cada tick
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

  // Active employee metadata and states
  const empData =
    employeeDb[selectedEmployee] ||
    dashboardService.getInitialEmployeeDb()["Keneth David"];
  const shiftState = empData?.shiftState || "NOT_STARTED";

  const formattedTime = currentTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const formattedDate = currentTime.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Filter calendar cells
  const filteredCalendarData = useMemo(() => {
    const currentCalendar = employeeDb[selectedEmployee]?.calendar || [];
    return currentCalendar.filter((item: any) => {
      return item.mes === displayedMes && item.anio === displayedAnio;
    });
  }, [displayedMes, displayedAnio, selectedEmployee, employeeDb]);

  // Helper to save database changes
  const saveEmployeeFields = (fields: Partial<EmployeeData>) => {
    setEmployeeDb((prev) => {
      const updated = {
        ...prev,
        [selectedEmployee]: {
          ...(prev[selectedEmployee] ||
            dashboardService.getInitialEmployeeDb()["Keneth David"]),
          ...fields,
        },
      };
      if (typeof window !== "undefined") {
        localStorage.setItem("majo_attendance_db", JSON.stringify(updated));
      }
      return updated;
    });
  };

  // Handle shifts events
  const handleMarkAction = (action: string) => {
    const timeString = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
    const todayKey = new Date().toISOString().split("T")[0];

    let newState = shiftState;
    const newReg = { ...(empData?.registeredTimes || {}) };
    const newCalendar = [...(empData?.calendar || [])];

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

    const workingStartTimeVal =
      action === "entrada" ||
      action === "break_fin" ||
      action === "almuerzo_fin" ||
      action === "baño_fin"
        ? Date.now()
        : action === "break_start" ||
            action === "almuerzo_start" ||
            action === "baño_start" ||
            action === "salida"
          ? 0
          : empData.workingStartTime;

    const breakStartTimeVal =
      action === "break_start" || action === "almuerzo_start"
        ? Date.now()
        : action === "break_fin" || action === "almuerzo_fin"
          ? 0
          : empData.breakStartTime;

    const bathStartTimeVal =
      action === "baño_start"
        ? Date.now()
        : action === "baño_fin"
          ? 0
          : empData.bathStartTime;

    saveEmployeeFields({
      shiftState: newState,
      registeredTimes: newReg,
      calendar: newCalendar,
      breakStartTime: breakStartTimeVal,
      bathStartTime: bathStartTimeVal,
      workingStartTime: workingStartTimeVal,
      overtimeStartTime: 0,
      workingSeconds: action === "entrada" ? 0 : empData.workingSeconds,
      breakSeconds: action === "entrada" ? 0 : empData.breakSeconds,
      lunchSeconds: action === "entrada" ? 0 : empData.lunchSeconds,
      bathSeconds: action === "entrada" ? 0 : empData.bathSeconds,
      overtimeSeconds: action === "entrada" ? 0 : empData.overtimeSeconds,
      breakLunchSeconds: action === "entrada" ? 0 : empData.breakLunchSeconds,
      lastEntryDate: action === "entrada" ? todayKey : empData.lastEntryDate,
    });
  };

  const handleReturnBano = () => {
    if (!activeBano) return;

    endBanoUsage();
    setBanos((prev) =>
      prev.map((item) =>
        item.id === activeBano.banoId
          ? { ...item, estado: "desocupado", usuarioActual: null }
          : item,
      ),
    );
    handleMarkAction("baño_fin");
  };

  // Format stopwatch integers
  const formatTimeHMS = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const formatTimeMS = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${String(secs).padStart(2, "0")}`;
  };

  //NUEVA FUNCIÓN: Calcular hora de retorno esperado
  const calcularHoraRetorno = (
    horaInicio: string,
    minutosDuracion: number,
  ): string => {
    if (!horaInicio || horaInicio === "--:--") return "--:--";

    // Parsear la hora (formato: "03:25:10 PM")
    const [time, period] = horaInicio.split(" ");
    const [hours, minutes, seconds] = time.split(":").map(Number);

    let hour24 = hours;
    if (period === "PM" && hours !== 12) hour24 += 12;
    if (period === "AM" && hours === 12) hour24 = 0;

    // Sumar minutos de duración
    const fecha = new Date();
    fecha.setHours(hour24, minutes + minutosDuracion, seconds || 0);

    // Formatear de vuelta a 12 horas
    const horaFinal = fecha.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    return horaFinal;
  };

  const getMetricsValue = (metricType: string): string => {
    const isStarted = shiftState !== "NOT_STARTED";

    const puntualidadBase = isStarted ? 1 : 0;
    const tardanzaBase = 0; // Sin horario definido aún
    const asistenciasBase = puntualidadBase + tardanzaBase;

    if (metricType === "Asistencias") {
      if (timeFilter === "dia") return String(asistenciasBase);
      if (timeFilter === "semana") return String(asistenciasBase);

      return String(
        Number(empData.metrics.tardanzas) + Number(empData.metrics.puntualidad),
      );
    }

    if (metricType === "Puntualidad") {
      if (timeFilter === "dia") return String(puntualidadBase);
      if (timeFilter === "semana") return String(puntualidadBase);

      return empData.metrics.puntualidad;
    }

    if (metricType === "Tardanza") {
      if (timeFilter === "dia") return "0";
      if (timeFilter === "semana") return "0";
      return empData.metrics.tardanzas;
    }

    if (metricType === "Faltas") {
      if (timeFilter === "dia") return "0";
      if (timeFilter === "semana") return "0";
      return empData.metrics.faltas;
    }

    if (metricType === "Tiempo Tardanza") {
      return "00:00";
    }

    if (metricType === "Exceso de Baño") {
      // Si está actualmente en baño y ya pasó de 0
      if (shiftState === "BATH" && empData.bathSeconds < 0) {
        return formatBanoTime(empData.bathSeconds);
      }

      // Si no está en baño pero hay un registro negativo acumulado hoy
      if (empData.bathSeconds < 0 && shiftState !== "BATH") {
        return formatBanoTime(empData.bathSeconds);
      }

      // Valores por defecto según filtro
      if (timeFilter === "dia") return "00:00";
      if (timeFilter === "semana")
        return formatTimeMS(
          empData.bathSeconds > 0 ? 0 : Math.abs(empData.bathSeconds),
        );
      return empData.metrics.excesoBano;
    }
    if (metricType === "Horas Laborales Mes") {
      if (shiftState === "ENDED") {
        return calcularDiferenciaHoras(
          empData.registeredTimes.entrada,
          empData.registeredTimes.salida,
        ).slice(0, 5);
      }
      if (["WORKING", "BREAK", "LUNCH", "BATH"].includes(shiftState)) {
        return formatTimeHMS(empData.workingSeconds || 0).slice(0, 5);
      }

      // Por defecto si no ha empezado
      return "00:00";
    }

    if (metricType === "Horas Extras Mes") {
      // Si el filtro NO es "dia", no mostrar extras del día actual
      if (timeFilter !== "dia") return "00:00";

      const horasLab = calcularDiferenciaHoras(
        empData.registeredTimes.entrada,
        empData.registeredTimes.salida,
      );
      return calcularHorasExtras(horasLab).slice(0, 5);
    }

    return "";
  };

  return (
    <div className="w-full min-h-[calc(100vh-1rem)] p-4 md:p-8 flex flex-col gap-6 font-inter bg-slate-50 text-slate-900 dark:bg-[#0b0f19] dark:text-white transition-colors duration-300">
      {/* ── HEADER ── */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <Clock size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
              Módulo de control de asistencia
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl">
              Registro de Asistencia
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500">
              Cargo:{" "}
              <span className="font-black text-[#0061bd]">{empData.cargo}</span>{" "}
              · Área:{" "}
              <span className="font-black text-[#0061bd]">{empData.area}</span>
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl">
            {formattedTime}
          </p>
          <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
            {formattedDate}
          </p>
        </div>
      </header>

      {/* 2. BOTONES DE ACCIÓN (ARRIBA): Botones grandes, estilizados y con gradientes */}
      <section className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-5 shadow-lg flex flex-col gap-4 text-slate-900 dark:text-white">
        <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] flex items-center gap-1.5">
          <LogIn size={14} /> Panel de Acciones de Jornada
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {/* ENTRADA BUTTON */}
          <Button
            onClick={() => handleMarkAction("entrada")}
            disabled={shiftState !== "NOT_STARTED"}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${
              shiftState === "NOT_STARTED"
                ? "bg-gradient-to-br from-emerald-500 to-teal-700 hover:from-emerald-400 hover:to-teal-600 text-white shadow-emerald-950/20"
                : "bg-gradient-to-br from-emerald-500 to-teal-700 opacity-60 text-white cursor-not-allowed"
            }`}
          >
            <LogIn
              size={22}
              className={
                shiftState === "NOT_STARTED"
                  ? "text-white"
                  : "text-slate-300 dark:text-slate-600"
              }
            />
            <span>ENTRADA</span>
          </Button>

          {/* BAÑO BUTTON */}
          <Button
            onClick={() =>
              shiftState === "BATH"
                ? handleReturnBano()
                : setBanosModalOpen(true)
            }
            disabled={shiftState !== "WORKING" && shiftState !== "BATH"}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${
              shiftState === "WORKING"
                ? "bg-gradient-to-br from-purple-500 to-indigo-700 hover:from-purple-400 hover:to-indigo-600 text-white"
                : shiftState === "BATH"
                  ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
                  : "bg-gradient-to-br from-purple-500 to-indigo-700 opacity-60 text-white cursor-not-allowed"
            }`}
          >
            <Smile
              size={22}
              className={
                shiftState === "WORKING" || shiftState === "BATH"
                  ? "text-white"
                  : "text-slate-300 dark:text-slate-600"
              }
            />
            <span>{shiftState === "BATH" ? "RETORNO BAÑO" : "IR AL BAÑO"}</span>
            {shiftState === "BATH" && (
              <span className="text-[8px] font-mono tracking-widest text-emerald-200">
                Corriendo...
              </span>
            )}
          </Button>

          {/* BREAK (RECESO) BUTTON */}
          <Button
            onClick={() =>
              handleMarkAction(
                shiftState === "BREAK" ? "break_fin" : "break_start",
              )
            }
            disabled={
              !(shiftState === "WORKING" || shiftState === "BREAK") ||
              empData.registeredTimes.breakFin !== "--:--"
            }
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${
              shiftState === "WORKING"
                ? "bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white"
                : shiftState === "BREAK"
                  ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
                  : "bg-gradient-to-br from-amber-500 to-orange-600 opacity-60 text-white cursor-not-allowed"
            }`}
          >
            <Coffee
              size={22}
              className={
                shiftState === "WORKING" || shiftState === "BREAK"
                  ? "text-white"
                  : "text-slate-300 dark:text-slate-600"
              }
            />
            <span>
              {shiftState === "BREAK" ? "FIN BREAK" : "INICIAR BREAK"}
            </span>
            {shiftState === "BREAK" && (
              <span className="text-[8px] font-mono tracking-widest text-emerald-200">
                Corriendo...
              </span>
            )}
            {/* Indicador si ya se usó */}
            {empData.registeredTimes.breakFin !== "--:--" &&
              shiftState !== "BREAK"}
          </Button>

          {/* ALMUERZO BUTTON */}
          <Button
            onClick={() =>
              handleMarkAction(
                shiftState === "LUNCH" ? "almuerzo_fin" : "almuerzo_start",
              )
            }
            disabled={
              // Solo habilitado si está trabajando O en almuerzo Y NO se ha finalizado el almuerzo hoy
              !(shiftState === "WORKING" || shiftState === "LUNCH") ||
              empData.registeredTimes.almuerzoFin !== "--:--"
            }
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${
              shiftState === "WORKING"
                ? "bg-gradient-to-br from-cyan-500 to-sky-700 hover:from-cyan-400 hover:to-sky-600 text-white"
                : shiftState === "LUNCH"
                  ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
                  : "bg-gradient-to-br from-cyan-500 to-sky-700 opacity-60 text-white cursor-not-allowed"
            }`}
          >
            <Utensils
              size={22}
              className={
                shiftState === "WORKING" || shiftState === "LUNCH"
                  ? "text-white"
                  : "text-slate-300 dark:text-slate-600"
              }
            />
            <span>
              {shiftState === "LUNCH" ? "FIN ALMUERZO" : "INICIAR ALMUERZO"}
            </span>
            {shiftState === "LUNCH" && (
              <span className="text-[8px] font-mono tracking-widest text-emerald-200">
                Corriendo...
              </span>
            )}
            {/* Indicador si ya se usó */}
            {empData.registeredTimes.almuerzoFin !== "--:--" &&
              shiftState !== "LUNCH"}
          </Button>

          {/* SALIDA BUTTON */}
          <Button
            onClick={() => handleMarkAction("salida")}
            disabled={
              !["WORKING", "BREAK", "LUNCH", "BATH"].includes(shiftState)
            }
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${
              ["WORKING", "BREAK", "LUNCH", "BATH"].includes(shiftState)
                ? "bg-gradient-to-br from-rose-500 to-red-700 hover:from-rose-400 hover:to-red-600 text-white shadow-rose-950/20"
                : shiftState === "ENDED"
                  ? "bg-gradient-to-br from-rose-500 to-red-700 opacity-60 text-white cursor-not-allowed"
                  : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"
            }`}
          >
            <LogOut
              size={22}
              className={
                ["WORKING", "BREAK", "LUNCH", "BATH"].includes(shiftState)
                  ? "text-white"
                  : "text-slate-300 dark:text-slate-600"
              }
            />
            <span>SALIDA</span>
          </Button>

          {/* DOCUMENTOS BUTTON */}
          <Button
            onClick={() => setShowDocsModal(true)}
            className="h-20 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-linear-to-br from-blue-600 to-indigo-800 hover:from-blue-500 hover:to-indigo-700 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1.5 cursor-pointer border border-blue-500/20"
          >
            <FileText size={22} className="text-white" />
            <span>DOCUMENTOS</span>
          </Button>

          {/* RECIBOS POR HONORARIOS BUTTON */}
          <Button
            onClick={() => setShowReceiptsModal(true)}
            className="h-20 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-linear-to-br from-violet-600 to-fuchsia-800 hover:from-violet-500 hover:to-fuchsia-700 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1.5 cursor-pointer border border-violet-500/20"
          >
            <Receipt size={22} className="text-white" />
            <span>REC. HONORARIOS</span>
          </Button>
        </div>
      </section>

      {/* 3. TABLA DE REGISTROS (CENTRO): Fila horizontal de timestamps */}
      <section className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-5 shadow-lg text-slate-900 dark:text-white">
        <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] mb-4 flex items-center gap-1.5">
          <Clock size={14} /> Historial de Timestamps del Día de Hoy
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {[
            {
              label: "Entrada",
              value:
                empData.registeredTimes.entrada &&
                empData.registeredTimes.entrada !== "--:--"
                  ? convertirA24h(empData.registeredTimes.entrada).slice(0, 5)
                  : "--:--",
              color: "border-emerald-500/30",
              isActive: false,
            },
            {
              label: "Break",
              value:
                shiftState === "BREAK"
                  ? `${convertirA24h(empData.registeredTimes.breakInicio)} - ${convertirA24h(calcularHoraRetorno(empData.registeredTimes.breakInicio, 15))}`
                  : empData.registeredTimes.breakFin &&
                      empData.registeredTimes.breakFin !== "--:--"
                    ? `${convertirA24h(empData.registeredTimes.breakInicio)} - ${convertirA24h(empData.registeredTimes.breakFin)}`
                    : empData.breakSeconds && empData.breakSeconds > 0
                      ? formatTimeHMS(empData.breakSeconds)
                      : "--:--",
              color: "border-amber-500/30",
              isActive: shiftState === "BREAK",
              isBreak: true,
            },
            {
              label: "Almuerzo",
              value:
                shiftState === "LUNCH"
                  ? `${convertirA24h(empData.registeredTimes.almuerzoInicio)} - ${convertirA24h(calcularHoraRetorno(empData.registeredTimes.almuerzoInicio, 45))}`
                  : empData.registeredTimes.almuerzoFin &&
                      empData.registeredTimes.almuerzoFin !== "--:--"
                    ? `${convertirA24h(empData.registeredTimes.almuerzoInicio)} - ${convertirA24h(empData.registeredTimes.almuerzoFin)}`
                    : empData.lunchSeconds && empData.lunchSeconds > 0
                      ? formatTimeHMS(empData.lunchSeconds)
                      : "--:--",
              color: "border-cyan-500/30",
              isActive: shiftState === "LUNCH",
              isLunch: true,
            },
            {
              label: "Salida",
              value:
                empData.registeredTimes.salida &&
                empData.registeredTimes.salida !== "--:--"
                  ? convertirA24h(empData.registeredTimes.salida).slice(0, 5)
                  : "--:--",
              color: "border-rose-500/30",
              isActive: false,
            },
            {
              label: "Baño",
              value:
                shiftState === "BATH"
                  ? formatBanoTime(empData.bathSeconds ?? 1200)
                  : empData.bathSeconds &&
                      empData.bathSeconds > 0 &&
                      empData.bathSeconds !== 1200
                    ? formatTimeHMS(empData.bathSeconds)
                    : "--:--",
              color: "border-purple-500/30",
              isActive: shiftState === "BATH",
            },
            {
              label: "Horas Laborales",
              value:
                empData.registeredTimes.entrada &&
                empData.registeredTimes.entrada !== "--:--"
                  ? formatTimeHMS(empData.workingSeconds || 0).slice(0, 5)
                  : "--:--",
              color: "border-sky-500/30",
              isActive: shiftState === "WORKING",
            },
            {
              label: "Horas Extras",
              value:
                empData.registeredTimes.entrada &&
                empData.registeredTimes.entrada !== "--:--"
                  ? calcularHorasExtras(
                      calcularDiferenciaHoras(
                        empData.registeredTimes.entrada,
                        empData.registeredTimes.salida,
                      ),
                    )
                  : "--:--",
              color: "border-indigo-500/30",
              isActive:
                ["WORKING", "BREAK", "LUNCH", "BATH"].includes(shiftState) &&
                currentTime.getHours() >= 15,
            },
          ].map((t, idx) => (
            <div
              key={idx}
              className={`bg-slate-50 dark:bg-[#0b0f19] border-t-4 ${t.color} rounded-lg p-3 text-center shadow-inner flex flex-col justify-center relative`}
            >
              <span className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-none mb-1.5 flex items-center justify-center gap-1">
                {t.label}
                {t.isActive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                )}
              </span>

              {/* Lógica especial para Break y Almuerzo con colores */}
              {(t.isBreak || t.isLunch) && t.isActive ? (
                <div className="flex items-center justify-center gap-1.5">
                  <span className="text-xs font-bold font-mono text-emerald-500 dark:text-emerald-400">
                    {convertirA24h(
                      empData.registeredTimes[
                        t.isBreak ? "breakInicio" : "almuerzoInicio"
                      ],
                    )}
                  </span>
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                    -
                  </span>
                  <span className="text-xs font-bold font-mono text-slate-400 dark:text-slate-500">
                    {convertirA24h(
                      calcularHoraRetorno(
                        empData.registeredTimes[
                          t.isBreak ? "breakInicio" : "almuerzoInicio"
                        ],
                        t.isBreak ? 15 : 45,
                      ),
                    )}
                  </span>
                </div>
              ) : (t.isBreak || t.isLunch) &&
                empData.registeredTimes[
                  t.isBreak ? "breakFin" : "almuerzoFin"
                ] &&
                empData.registeredTimes[
                  t.isBreak ? "breakFin" : "almuerzoFin"
                ] !== "--:--" ? (
                <div className="flex items-center justify-center gap-1.5">
                  <span className="text-xs font-bold font-mono text-slate-800 dark:text-white">
                    {convertirA24h(
                      empData.registeredTimes[
                        t.isBreak ? "breakInicio" : "almuerzoInicio"
                      ],
                    )}
                  </span>
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                    -
                  </span>
                  <span className="text-xs font-bold font-mono text-slate-800 dark:text-white">
                    {convertirA24h(
                      empData.registeredTimes[
                        t.isBreak ? "breakFin" : "almuerzoFin"
                      ],
                    )}
                  </span>
                </div>
              ) : (
                <span
                  className={`text-xs font-bold font-mono ${
                    t.isActive
                      ? "text-emerald-500 dark:text-emerald-400 font-bold"
                      : "text-slate-800 dark:text-white"
                  }`}
                >
                  {t.value}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* PANEL GRID: IZQUIERDA (MÉTRICAS) VS DERECHA (CALENDARIO) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch text-slate-900 dark:text-white">
        {/* 4. PANEL IZQUIERDA (MÉTRICAS): Cards con iconos circulares */}
        <aside className="lg:col-span-5 flex flex-col gap-3">
          <div className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-4 flex items-center justify-between shadow-md">
            <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] flex items-center gap-1.5">
              <Award size={14} /> Métricas de Desempeño
            </h3>
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 capitalize">
              Filtro: {timeFilter}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
            {[
              {
                t: "Asistencias",
                i: (
                  <Users
                    size={20}
                    className="text-emerald-500 dark:text-emerald-400"
                  />
                ),
                bg: "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20",
              },
              {
                t: "Puntualidad",
                i: (
                  <CheckCircle2
                    size={20}
                    className="text-cyan-600 dark:text-cyan-400"
                  />
                ),
                bg: "bg-cyan-50 dark:bg-cyan-500/10 border-cyan-200 dark:border-cyan-500/20",
              },
              {
                t: "Tardanza",
                i: (
                  <Clock
                    size={20}
                    className="text-amber-600 dark:text-amber-400"
                  />
                ),
                bg: "bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20",
              },
              {
                t: "Faltas",
                i: (
                  <XCircle
                    size={20}
                    className="text-rose-600 dark:text-rose-400"
                  />
                ),
                bg: "bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20",
              },
              {
                t: "Tiempo Tardanza",
                i: (
                  <Clock
                    size={20}
                    className="text-[#4f46e5] dark:text-[#818cf8]"
                  />
                ),
                bg: "bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/20",
                runs: shiftState === "BREAK" || shiftState === "LUNCH",
              },
              {
                t: "Exceso de Baño",
                i: (
                  <HelpCircle
                    size={20}
                    className="text-purple-600 dark:text-purple-400"
                  />
                ),
                bg: "bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/20",
                runs: shiftState === "BATH",
              },
              ...(userRole === "empleado"
                ? [
                    {
                      t: "Horas Laborales Mes",
                      i: (
                        <Clock
                          size={20}
                          className="text-sky-600 dark:text-sky-400"
                        />
                      ),
                      bg: "bg-sky-50 dark:bg-sky-500/10 border-sky-200 dark:border-sky-500/20",
                    },
                    {
                      t: "Horas Extras Mes",
                      i: (
                        <Clock
                          size={20}
                          className="text-violet-600 dark:text-violet-400"
                        />
                      ),
                      bg: "bg-violet-50 dark:bg-violet-500/10 border-violet-200 dark:border-violet-500/20",
                    },
                  ]
                : []),
            ].map((s, idx) => (
              <Card
                key={idx}
                className="border border-slate-200 dark:border-[#243049] shadow-md rounded-xl p-4 bg-white dark:bg-[#151c2c] flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:scale-[1.02]"
              >
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3 block">
                  {s.t}
                </span>
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`text-2xl xl:text-3xl font-black leading-none tracking-tighter tabular-nums ${
                      s.runs
                        ? "text-emerald-500 dark:text-emerald-400 font-mono animate-pulse"
                        : "text-sky-600 dark:text-[#00e5ff]"
                    }`}
                  >
                    {getMetricsValue(s.t)}
                  </span>
                  <div
                    className={`p-2.5 rounded-full border ${s.bg} flex-shrink-0 shadow-inner`}
                  >
                    {s.i}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </aside>

        {/* 5. PANEL DERECHA (CALENDARIO): Celdas de colores */}
        <main className="lg:col-span-7 bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl shadow-xl overflow-hidden flex flex-col min-h-[450px]">
          {/* Calendar Header with tab filters */}
          <div className="p-4 border-b border-slate-200 dark:border-[#243049] flex flex-col gap-4 sm:flex-row justify-between items-start sm:items-center bg-white dark:bg-[#151c2c]">
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-sky-600 dark:text-[#00e5ff]">
                Registro Mensual
              </p>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                {monthLabel} {displayedAnio}
                {viewingPrevMonth && (
                  <span className="text-[9px] font-black uppercase tracking-widest bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-700/40 px-2 py-0.5 rounded-full">
                    Mes anterior
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Visualizando registros de:{" "}
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  {selectedEmployee}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Botón mes anterior */}
              <button
                onClick={() => setViewingPrevMonth((v) => !v)}
                className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-3 h-9 rounded-lg border transition-all cursor-pointer ${
                  viewingPrevMonth
                    ? "bg-amber-500 dark:bg-amber-600 text-white border-amber-600 dark:border-amber-500 shadow-md"
                    : "bg-white dark:bg-[#0b0f19] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#243049] hover:bg-slate-100 dark:hover:bg-[#1a2336]"
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M15 18l-6-6 6-6" />
                </svg>
                {viewingPrevMonth ? "Volver al mes actual" : "Mes anterior"}
              </button>

              {/* Día, Semana, Año filters Eliminado 
              <Tabs value={timeFilter} onValueChange={setTimeFilter} className="h-9">
                <TabsList className="bg-slate-100 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] h-9 p-1 rounded-lg">
                  {[
                    { value: "dia", label: "Día" },
                    { value: "semana", label: "Semana" },
                    { value: "año", label: "Año" }
                  ].map((tab) => (
                    <TabsTrigger key={tab.value} value={tab.value} className="h-7 px-4 text-[10px] sm:text-xs font-black data-[state=active]:bg-white dark:data-[state=active]:bg-[#151c2c] data-[state=active]:text-sky-600 dark:data-[state=active]:text-[#00e5ff] cursor-pointer text-slate-400">{tab.label}</TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
              */}
            </div>
          </div>

          {/* Week days labels */}
          <div className="grid grid-cols-7 bg-slate-50 dark:bg-[#0b0f19]/70 border-b border-slate-200 dark:border-[#243049] uppercase shrink-0">
            {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((d) => (
              <div
                key={d}
                className="text-center py-2 text-[9px] font-black text-slate-500 dark:text-slate-400 tracking-widest"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 grid-rows-5 divide-x divide-y divide-slate-200 dark:divide-[#243049]/50 bg-white dark:bg-[#151c2c] flex-1">
            {Array.from({ length: 35 }).map((_, index) => {
              const dayNumber = index - firstWeekday + 1;
              const esDiaValido = dayNumber > 0 && dayNumber <= daysInMonth;
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const info = filteredCalendarData.find(
                (d: any) => d.dia === dayNumber,
              );
              const isSelectedDay = dia && String(dayNumber) === dia;

              return (
                <div
                  key={index}
                  onClick={() => {
                    if (esDiaValido)
                      setSelectedDayInfo({
                        day: dayNumber,
                        mes: displayedMes,
                        anio: displayedAnio,
                      });
                  }}
                  className={`p-3 md:p-4 transition-all relative flex flex-col justify-between ${
                    esDiaValido
                      ? "hover:bg-slate-50 dark:hover:bg-[#1a2336] cursor-pointer"
                      : "bg-transparent opacity-20"
                  } ${
                    isSelectedDay
                      ? "ring-2 ring-sky-500 dark:ring-[#00e5ff] rounded-lg shadow-lg z-10 bg-slate-50 dark:bg-[#1a2336]"
                      : ""
                  }`}
                >
                  <div className="flex justify-between items-start w-full leading-none">
                    <span className="text-[10px] font-black text-slate-400">
                      {esDiaValido ? dayNumber : ""}
                    </span>
                  </div>

                  <div className="w-full flex flex-col justify-center mt-3 flex-1">
                    {info ? (
                      <div
                        className={`text-[8px] sm:text-[9px] font-black rounded-lg text-center py-1.5 mx-auto w-[95%] max-w-[120px] uppercase tracking-widest shadow-md border ${
                          info.tipo === "asistencia"
                            ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30"
                            : info.tipo === "tardanza"
                              ? "bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/30"
                              : "bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/30"
                        }`}
                      >
                        {info.valor}
                      </div>
                    ) : esDiaValido ? (
                      <span className="text-[8px] font-black text-slate-300 dark:text-slate-500 uppercase tracking-wider text-center block">
                        Libre
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>

      <BanosModal
        open={banosModalOpen}
        onOpenChange={setBanosModalOpen}
        banos={banos}
        currentUserName={selectedEmployee}
        onBanoSelected={(bano) => {
          startBanoUsage(bano.id, bano.nombre, selectedEmployee);
          setBanos((prev) =>
            prev.map((item) =>
              item.id === bano.id
                ? {
                    ...item,
                    estado: "ocupado",
                    usuarioActual: selectedEmployee,
                  }
                : item,
            ),
          );
          handleMarkAction("baño_start");
        }}
      />

      {/* MODAL DOCUMENTOS */}
      <Dialog open={showDocsModal} onOpenChange={setShowDocsModal}>
        <DialogContent className="max-w-2xl bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-900 dark:text-white rounded-xl shadow-2xl p-6">
          <DialogHeader className="border-b border-slate-200 dark:border-[#243049] pb-4">
            <DialogTitle className="text-xl font-black text-sky-600 dark:text-[#00e5ff] flex items-center gap-2">
              <FileText size={24} />
              Gestión de Documentos Personales
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Aquí puedes ver, descargar y cargar tus documentos y constancias
              de trabajo oficiales.
            </DialogDescription>
          </DialogHeader>

          {/* List of current documents */}
          <div className="space-y-4 my-4 max-h-[250px] overflow-y-auto pr-1">
            <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider">
              Mis Documentos Registrados ({documentsList.length})
            </h4>
            <div className="flex flex-col gap-2">
              {documentsList.map((doc) => (
                <div
                  key={doc.id}
                  className="flex justify-between items-center bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] rounded-lg p-3 hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-sky-100 dark:bg-sky-950/40 rounded-lg text-sky-600 dark:text-sky-400">
                      <FileText size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-white truncate max-w-[250px]">
                        {doc.name}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">
                        {doc.category} · {doc.size} · Subido el {doc.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        alert(`Simulando descarga de: ${doc.name}`)
                      }
                      className="text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-[#00e5ff] hover:bg-slate-100 dark:hover:bg-[#1a2336] h-8 w-8 rounded-lg cursor-pointer"
                      title="Descargar documento"
                    >
                      <Download size={16} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        const filtered = documentsList.filter(
                          (d) => d.id !== doc.id,
                        );
                        setDocumentsList(filtered);
                        localStorage.setItem(
                          "majo_documents",
                          JSON.stringify(filtered),
                        );
                      }}
                      className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-[#1a2336] h-8 w-8 rounded-lg cursor-pointer"
                      title="Eliminar documento"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              ))}
              {documentsList.length === 0 && (
                <div className="text-center py-6 text-slate-400 border border-dashed border-slate-200 dark:border-[#243049] rounded-lg">
                  <p className="text-xs font-semibold">
                    No tienes documentos registrados en este momento.
                  </p>
                </div>
              )}
            </div>
          </div>

          <Separator className="bg-slate-200 dark:bg-[#243049] my-2" />

          {/* Form to simulate document upload */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newDocName.trim()) return;
              const newDoc = {
                id: Date.now().toString(),
                name: newDocName.endsWith(".pdf")
                  ? newDocName
                  : `${newDocName}.pdf`,
                category: newDocCategory,
                date: new Date().toISOString().split("T")[0],
                size: `${(Math.random() * 2 + 0.5).toFixed(1)} MB`,
              };
              const updated = [...documentsList, newDoc];
              setDocumentsList(updated);
              localStorage.setItem("majo_documents", JSON.stringify(updated));
              setNewDocName("");
              setNewDocCategory("Otros");
            }}
            className="space-y-4"
          >
            <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider">
              Cargar Nuevo Documento (Simulado)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">
                  Nombre del Documento
                </label>
                <input
                  type="text"
                  placeholder="Ej. Constancia_Estudios"
                  value={newDocName}
                  onChange={(e) => setNewDocName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-bold text-slate-800 dark:text-white rounded-lg h-9 px-3 outline-none focus:ring-1 focus:ring-sky-500 dark:focus:ring-[#00e5ff]"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">
                  Categoría
                </label>
                <Select
                  onValueChange={setNewDocCategory}
                  value={newDocCategory}
                >
                  <SelectTrigger className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-semibold text-slate-800 dark:text-white h-9 rounded-lg">
                    <SelectValue placeholder="Seleccione..." />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-800 dark:text-white">
                    {[
                      "Contrato",
                      "CV",
                      "Identificación",
                      "Certificado",
                      "Otros",
                    ].map((cat) => (
                      <SelectItem
                        key={cat}
                        value={cat}
                        className="font-bold text-[11px] hover:bg-slate-100 dark:hover:bg-[#24334a]"
                      >
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border border-dashed border-slate-200 dark:border-[#243049] rounded-lg p-3 text-center bg-slate-50 dark:bg-[#0b0f19]/30 flex flex-col justify-center items-center gap-1 hover:bg-slate-100/50 dark:hover:bg-[#0b0f19]/50 transition-colors">
              <UploadCloud
                size={24}
                className="text-slate-400 dark:text-slate-500"
              />
              <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase">
                Selección de Archivo Simulada
              </p>
              <p className="text-[9px] text-slate-400">
                El sistema procesará el archivo cargado de forma local.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="text-xs font-black uppercase tracking-wider rounded-lg h-9 px-4 border-slate-200 dark:border-[#243049] bg-white dark:bg-[#0b0f19] hover:bg-slate-100 dark:hover:bg-[#1e293b] cursor-pointer"
                >
                  Cerrar
                </Button>
              </DialogClose>
              <Button
                type="submit"
                className="text-xs font-black uppercase tracking-wider bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white rounded-lg h-9 px-5 flex items-center gap-1.5 shadow-md shadow-sky-950/20 hover:scale-[1.02] transition-transform cursor-pointer"
              >
                <Plus size={14} />
                Agregar Documento
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL RECIBOS POR HONORARIOS */}
      <Dialog open={showReceiptsModal} onOpenChange={setShowReceiptsModal}>
        <DialogContent className="max-w-2xl bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-900 dark:text-white rounded-xl shadow-2xl p-6">
          <DialogHeader className="border-b border-slate-200 dark:border-[#243049] pb-4">
            <DialogTitle className="text-xl font-black text-violet-600 dark:text-[#c084fc] flex items-center gap-2">
              <Receipt size={24} />
              Declaración de Recibos por Honorarios
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Registra tu facturación mensual de recibos por honorarios emitidos
              para la empresa.
            </DialogDescription>
          </DialogHeader>

          {/* List of submitted receipts */}
          <div className="space-y-4 my-4 max-h-[180px] overflow-y-auto pr-1">
            <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider">
              Historial de Recibos Registrados ({receiptsList.length})
            </h4>
            <div className="flex flex-col gap-2">
              {receiptsList.map((rec) => (
                <div
                  key={rec.id}
                  className="flex justify-between items-center bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] rounded-lg p-3 hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-violet-100 dark:bg-violet-950/40 rounded-lg text-violet-600 dark:text-violet-400">
                      <Receipt size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-white">
                        {rec.number} ·{" "}
                        <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                          S/. {rec.amount.toLocaleString()}
                        </span>
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold font-mono">
                        Mes: {rec.month} · Declarado el {rec.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        rec.status === "Aprobado"
                          ? "bg-emerald-50 dark:bg-emerald-950/45 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                          : "bg-amber-50 dark:bg-amber-950/45 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800"
                      }`}
                    >
                      {rec.status}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        alert(`Descargando comprobante fiscal: ${rec.number}`)
                      }
                      className="text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-slate-100 dark:hover:bg-[#1a2336] h-8 w-8 rounded-lg cursor-pointer"
                      title="Descargar Comprobante"
                    >
                      <Download size={15} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator className="bg-slate-200 dark:bg-[#243049] my-2" />

          {/* Form to submit new receipt */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!receiptNumber.trim() || !receiptAmount) return;
              const newRec = {
                id: Date.now().toString(),
                month:
                  MESES.find((m) => m.value === receiptMonth)?.label ??
                  "Octubre",
                number: receiptNumber,
                amount: parseFloat(receiptAmount),
                date: new Date().toISOString().split("T")[0],
                status: "Pendiente",
              };
              const updated = [newRec, ...receiptsList];
              setReceiptsList(updated);
              localStorage.setItem("majo_receipts", JSON.stringify(updated));
              setReceiptNumber("");
              setReceiptAmount("");
            }}
            className="space-y-4"
          >
            <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider">
              Declarar Nuevo Recibo por Honorarios
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">
                  Mes de Facturación
                </label>
                <Select onValueChange={setReceiptMonth} value={receiptMonth}>
                  <SelectTrigger className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-semibold text-slate-800 dark:text-white h-9 rounded-lg">
                    <SelectValue placeholder="Seleccione..." />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-800 dark:text-white">
                    {MESES.map((m) => (
                      <SelectItem
                        key={m.value}
                        value={m.value}
                        className="font-bold text-[11px] hover:bg-slate-100 dark:hover:bg-[#24334a]"
                      >
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">
                  Número de Recibo
                </label>
                <input
                  type="text"
                  placeholder="Ej. E001-0062"
                  value={receiptNumber}
                  onChange={(e) => setReceiptNumber(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-bold text-slate-800 dark:text-white rounded-lg h-9 px-3 outline-none focus:ring-1 focus:ring-violet-500 dark:focus:ring-[#c084fc]"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">
                  Monto Total (S/.)
                </label>
                <input
                  type="number"
                  placeholder="1500"
                  value={receiptAmount}
                  onChange={(e) => setReceiptAmount(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-bold text-slate-800 dark:text-white rounded-lg h-9 px-3 outline-none focus:ring-1 focus:ring-violet-500 dark:focus:ring-[#c084fc]"
                  min="1"
                  required
                />
              </div>
            </div>

            <div className="border border-dashed border-slate-200 dark:border-[#243049] rounded-lg p-2.5 text-center bg-slate-50 dark:bg-[#0b0f19]/30 flex justify-center items-center gap-2 hover:bg-slate-100/50 dark:hover:bg-[#0b0f19]/50 transition-colors">
              <UploadCloud
                size={24}
                className="text-slate-400 dark:text-slate-500"
              />
              <div>
                <p className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase leading-none">
                  Adjuntar Archivo XML / PDF (Simulado)
                </p>
                <p className="text-[8px] text-slate-400 mt-1">
                  El archivo se guardará virtualmente para RRHH.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="text-xs font-black uppercase tracking-wider rounded-lg h-9 px-4 border-slate-200 dark:border-[#243049] bg-white dark:bg-[#0b0f19] hover:bg-slate-100 dark:hover:bg-[#1e293b] cursor-pointer"
                >
                  Cerrar
                </Button>
              </DialogClose>
              <Button
                type="submit"
                className="text-xs font-black uppercase tracking-wider bg-gradient-to-r from-violet-600 to-fuchsia-700 hover:from-violet-500 hover:to-fuchsia-600 text-white rounded-lg h-9 px-5 flex items-center gap-1.5 shadow-md shadow-violet-950/20 hover:scale-[1.02] transition-transform cursor-pointer"
              >
                <Send size={14} />
                Registrar Recibo
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL DETALLE DEL DÍA */}
      <Dialog
        open={!!selectedDayInfo}
        onOpenChange={(open) => {
          if (!open) setSelectedDayInfo(null);
        }}
      >
        <DialogContent className="max-w-md bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-900 dark:text-white rounded-xl shadow-2xl p-6">
          <DialogHeader className="border-b border-slate-200 dark:border-[#243049] pb-4">
            <DialogTitle className="text-xl font-black text-sky-600 dark:text-[#00e5ff] flex items-center gap-2">
              <Clock size={22} />
              Registros del día {selectedDayInfo?.day}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {selectedDayInfo && (
                <>
                  {MESES.find((m) => m.value === selectedDayInfo.mes)?.label}{" "}
                  {selectedDayInfo.anio} ·{" "}
                  <span className="font-bold text-slate-600 dark:text-slate-300">
                    {selectedEmployee}
                  </span>
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-3">
            {(() => {
              if (!selectedDayInfo) return null;

              // Buscar registro específico en el calendario para ese día/mes/año
              const dayEntry = (empData?.calendar || []).find(
                (c: any) =>
                  c.dia === selectedDayInfo.day &&
                  c.mes === selectedDayInfo.mes &&
                  c.anio === selectedDayInfo.anio,
              );

              const reg = empData?.registeredTimes || {};

              // ✅ CORRECCIÓN: Validar si es el día ACTUAL real usando fecha del sistema
              const today = new Date();
              const isCurrentActiveDay =
                selectedDayInfo.day === today.getDate() &&
                selectedDayInfo.mes === String(today.getMonth() + 1) &&
                selectedDayInfo.anio === String(today.getFullYear());

              // Construir registros solo con datos REALES o nulos
              const records = [
                {
                  label: "Entrada",
                  icon: <LogIn size={15} className="text-emerald-500" />,
                  value: isCurrentActiveDay
                    ? reg.entrada
                    : dayEntry
                      ? dayEntry.valor
                      : null,
                },
                {
                  label: "Inicio Break",
                  icon: <Coffee size={15} className="text-amber-500" />,
                  value: isCurrentActiveDay ? reg.breakInicio : null, // No hay histórico detallado de breaks pasados aún
                },
                {
                  label: "Fin Break",
                  icon: <Coffee size={15} className="text-amber-400" />,
                  value: isCurrentActiveDay ? reg.breakFin : null,
                },
                {
                  label: "Inicio Almuerzo",
                  icon: <Utensils size={15} className="text-orange-500" />,
                  value: isCurrentActiveDay ? reg.almuerzoInicio : null,
                },
                {
                  label: "Fin Almuerzo",
                  icon: <Utensils size={15} className="text-orange-400" />,
                  value: isCurrentActiveDay ? reg.almuerzoFin : null,
                },
                {
                  label: "Salida",
                  icon: <LogOut size={15} className="text-rose-500" />,
                  value: isCurrentActiveDay ? reg.salida : null,
                },
              ];

              // Filtrar solo los registros que tienen valor real
              const validRecords = records.filter(
                (r) => r.value && r.value !== "--:--",
              );

              if (validRecords.length === 0 && !dayEntry) {
                return (
                  <div className="flex flex-col items-center justify-center py-8 gap-3 text-center">
                    <XCircle
                      size={36}
                      className="text-slate-300 dark:text-slate-600"
                    />
                    <p className="text-sm font-bold text-slate-400 dark:text-slate-500">
                      Sin registros para este día
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-600">
                      El colaborador no marcó asistencia.
                    </p>
                  </div>
                );
              }

              return (
                <div className="flex flex-col gap-2">
                  {dayEntry && (
                    <div
                      className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border w-fit mb-1 ${
                        dayEntry.tipo === "asistencia"
                          ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-600/30"
                          : dayEntry.tipo === "tardanza"
                            ? "bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-600/30"
                            : "bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-600/30"
                      }`}
                    >
                      Estado: {dayEntry.tipo}
                    </div>
                  )}
                  {validRecords.map((r, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] rounded-lg px-4 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        {r.icon}
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          {r.label}
                        </span>
                      </div>
                      <span className="text-xs font-black text-slate-800 dark:text-white font-mono tabular-nums">
                        {r.value}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
          <div className="flex justify-end mt-5 pt-4 border-t border-slate-200 dark:border-[#243049]">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                className="text-xs font-black uppercase tracking-wider rounded-lg h-9 px-5 border-slate-200 dark:border-[#243049] bg-white dark:bg-[#0b0f19] hover:bg-slate-100 dark:hover:bg-[#1e293b] cursor-pointer"
              >
                Cerrar
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
