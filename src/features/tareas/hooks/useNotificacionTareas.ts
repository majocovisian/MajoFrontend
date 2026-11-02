"use client";
import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { useNotifications } from "@/features/layout/context/NotificationsContext";
import { useTareasSocket } from "./useTareasSocket";
import type { PayloadNotificacion } from "@/types/tarea.types";

const notificacionesVistas = new Set<string>();

function notificarNavegador(titulo: string, cuerpo: string) {
  if (typeof window === "undefined") return;
  if (document.visibilityState === "visible") return;
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(titulo, { body: cuerpo });
  }
}

export function useNotificacionTareas(userId?: string | number) {
  const { push } = useNotifications();
  const userIdRef = useRef(userId);

  useEffect(() => {
    userIdRef.current = userId;
  }, [userId]);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      Notification.requestPermission();
    }
  }, []);

  const manejar = useCallback(
    ({ action, tarea }: { action: string; tarea: any }) => {
      if (action) return;
      const uid = userIdRef.current;
      if (!uid) return;
      const yo = String(uid);
      const estado = String(tarea?.estado ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

      const idTarea = String(tarea?.id ?? "");
      const idEmpleado = String(
        tarea?.asignadoA?.id ?? tarea?.idEmpleado ?? tarea?.id_empleado ?? "",
      );
      const idCreador = String(
        tarea?.asignadoPor?.id ?? tarea?.idCreador ?? tarea?.id_creador ?? "",
      );
      const nombreEmpleado = tarea?.asignadoA?.nombre ?? "Un colaborador";
      const nombreCreador = tarea?.asignadoPor?.nombre ?? "Un supervisor";

      const claveUnica = `${action}-${idTarea}-${yo}`;
      if (notificacionesVistas.has(claveUnica)) return;
      notificacionesVistas.add(claveUnica);

      setTimeout(() => notificacionesVistas.delete(claveUnica), 30000);

      if (action === "INSERT") {
        if (idEmpleado !== yo && idCreador !== yo) return;

        const soyAsignado = idEmpleado === yo;
        const titulo = soyAsignado
          ? "Te asignaron una tarea"
          : "Tarea creada";
        const descripcion = soyAsignado
          ? `Recibiste "${tarea.titulo}" · vence ${tarea.fechaVencimiento ?? "sin fecha"}`
          : `${nombreEmpleado} recibió "${tarea.titulo}"`;

        toast.success(titulo, {
          description: descripcion,
          duration: 5000,
        });
        push({
          id: Date.now(),
          kind: "tarea",
          title: soyAsignado ? "TAREA ASIGNADA" : "TAREA CREADA",
          description: descripcion,
          read: false,
          createdAt: "AHORA",
          href: "/tareas",
        } as any);
        notificarNavegador(titulo, tarea.titulo);
        return;
      }

      if (action === "UPDATE" && estado === "en progreso") {
        if (idCreador !== yo) return;

        const titulo = "Tarea iniciada";
        const descripcion = `${nombreEmpleado} inició "${tarea.titulo}".`;
        toast.info(titulo, { description: descripcion, duration: 5000 });
        push({
          id: Date.now(),
          kind: "tarea",
          title: "TAREA INICIADA",
          description: descripcion,
          read: false,
          createdAt: "AHORA",
          href: "/tareas",
        } as any);
        notificarNavegador(titulo, descripcion);
        return;
      }

      if (action === "UPDATE" && estado === "en revision") {
        if (idCreador !== yo) return;

        const clave = `review-${idTarea}-${yo}`;
        if (notificacionesVistas.has(clave)) return;
        notificacionesVistas.add(clave);
        setTimeout(() => notificacionesVistas.delete(clave), 30000);

        toast.info("Entrega por revisar", {
          description: `${nombreEmpleado} entregó "${tarea.titulo}" para revisión.`,
        });
        push({
          id: Date.now(),
          kind: "tarea",
          title: "ENTREGA POR REVISAR",
          description: `${nombreEmpleado} envió "${tarea.titulo}" y espera tu aprobación.`,
          read: false,
          createdAt: "AHORA",
          href: `/tareas?bandeja=${idEmpleado}`,
        } as any);
        notificarNavegador(
          "Entrega por revisar",
          `${nombreEmpleado} → ${tarea.titulo}`,
        );
        return;
      }

      if (
        action === "UPDATE" &&
        (estado === "completada" || estado === "devuelta" || estado === "rechazada")
      ) {
        if (idEmpleado !== yo) return;

        const clave = `result-${idTarea}-${yo}`;
        if (notificacionesVistas.has(clave)) return;
        notificacionesVistas.add(clave);
        setTimeout(() => notificacionesVistas.delete(clave), 30000);

        const aprobada = estado === "completada";
        const titulo = aprobada ? "Tarea aprobada" : "Tarea rechazada";
        const descripcionToast = aprobada
          ? `"${tarea.titulo}" fue aprobada exitosamente.`
          : `"${tarea.titulo}" tiene observaciones de ${nombreCreador}.`;

        if (aprobada) {
          toast.success(titulo, {
            description: descripcionToast,
            duration: 5000,
          });
        } else {
          toast.warning(titulo, {
            description: descripcionToast,
            duration: 6000,
          });
        }
        push({
          id: Date.now(),
          kind: "tarea",
          title: aprobada ? "TAREA APROBADA" : "TAREA RECHAZADA",
          description: aprobada
            ? `"${tarea.titulo}" fue aprobada por ${nombreCreador}.`
            : `${nombreCreador} devolvió "${tarea.titulo}" con observaciones.`,
          read: false,
          createdAt: "AHORA",
          href: "/tareas",
        } as any);
        notificarNavegador(titulo, tarea.titulo);
      }
    },
    [push],
  );

  const manejarNotificacion = useCallback(
    ({ tipo, destinatarioId, tarea }: PayloadNotificacion) => {
      const uid = userIdRef.current;
      if (!uid || String(destinatarioId) !== String(uid)) return;

      const configuracion = {
        asignada: {
          titulo: "Te asignaron una tarea",
          descripcion: `Recibiste "${tarea.titulo}".`,
          kind: "success" as const,
          panel: "TAREA ASIGNADA",
        },
        iniciada: {
          titulo: "Tarea iniciada",
          descripcion: `El empleado inició "${tarea.titulo}".`,
          kind: "info" as const,
          panel: "TAREA INICIADA",
        },
        entregada: {
          titulo: "Te están entregando una tarea",
          descripcion: `El empleado entregó "${tarea.titulo}" para revisión.`,
          kind: "info" as const,
          panel: "TAREA ENTREGADA",
        },
        aprobada: {
          titulo: "Tarea aprobada",
          descripcion: `Aprobaron "${tarea.titulo}".`,
          kind: "success" as const,
          panel: "TAREA APROBADA",
        },
        rechazada: {
          titulo: "Tarea rechazada",
          descripcion: `Rechazaron "${tarea.titulo}" y dejaron observaciones.`,
          kind: "warning" as const,
          panel: "TAREA RECHAZADA",
        },
      }[tipo];

      if (configuracion.kind === "success") {
        toast.success(configuracion.titulo, {
          description: configuracion.descripcion,
          duration: 6000,
        });
      } else if (configuracion.kind === "warning") {
        toast.warning(configuracion.titulo, {
          description: configuracion.descripcion,
          duration: 6000,
        });
      } else {
        toast.info(configuracion.titulo, {
          description: configuracion.descripcion,
          duration: 6000,
        });
      }

      push({
        id: Date.now(),
        kind: "tarea",
        title: configuracion.panel,
        description: configuracion.descripcion,
        read: false,
        createdAt: "AHORA",
        href: "/tareas",
      } as any);
      notificarNavegador(configuracion.titulo, configuracion.descripcion);
    },
    [push],
  );

  useTareasSocket(manejar, manejarNotificacion);
}
