"use client";
import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { useNotifications } from "@/features/layout/context/NotificationsContext";
import { useTareasSocket } from "./useTareasSocket";

const notificacionesVistas = new Set<string>();

function notificarNavegador(titulo: string, cuerpo: string) {
  if (typeof window === "undefined") return;
  if (document.visibilityState === "visible") return;
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(titulo, { body: cuerpo });
  }
}

export function useNotificacionTareas(userId?: string | number, role?: string) {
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
      const uid = userIdRef.current;
      if (!uid) return;
      const yo = String(uid);

      const idTarea = String(tarea?.id ?? "");
      const idEmpleado = String(
        tarea?.asignadoA?.id ?? tarea?.idEmpleado ?? tarea?.id_empleado ?? "",
      );
      const idCreador = String(
        tarea?.asignadoPor?.id ?? tarea?.idCreador ?? tarea?.id_creador ?? "",
      );
      const nombreEmpleado = tarea?.asignadoA?.nombre ?? "Un colaborador";
      const nombreCreador = tarea?.asignadoPor?.nombre ?? "Un supervisor";

      const esAdmin = role === "admin";
      const esSupervisor = role === "supervisor";

      const claveUnica = `${action}-${idTarea}-${yo}`;
      if (notificacionesVistas.has(claveUnica)) return;
      notificacionesVistas.add(claveUnica);

      setTimeout(() => notificacionesVistas.delete(claveUnica), 30000);

      if (action === "INSERT") {
        if (idEmpleado !== yo && !esAdmin) return;
        if (esSupervisor && idCreador !== yo && idEmpleado !== yo) return;

        const soyAsignado = idEmpleado === yo;
        const titulo = soyAsignado
          ? "📋 Nueva tarea asignada"
          : "📋 Tarea creada";
        const descripcionToast = soyAsignado
          ? `"${tarea.titulo}" · vence ${tarea.fechaVencimiento ?? "sin fecha"}`
          : `${nombreEmpleado} recibió "${tarea.titulo}"`;

        toast.success(titulo, {
          description: descripcionToast,
          duration: 5000,
        });
        push({
          id: Date.now(),
          kind: "tarea",
          title: soyAsignado ? "TAREA ASIGNADA" : "TAREA CREADA",
          description: soyAsignado
            ? `Se te asignó una nueva tarea operativa: "${tarea.titulo}".`
            : `Se registró una nueva tarea para ${nombreEmpleado}: "${tarea.titulo}".`,
          read: false,
          createdAt: "AHORA",
          href: "/tareas",
        } as any);
        notificarNavegador(titulo, tarea.titulo);
        return;
      }

      if (action === "UPDATE" && tarea?.estado === "En Revisión") {
        if (idCreador !== yo && !esAdmin) return;

        const clave = `review-${idTarea}-${yo}`;
        if (notificacionesVistas.has(clave)) return;
        notificacionesVistas.add(clave);
        setTimeout(() => notificacionesVistas.delete(clave), 30000);

        toast.info("📨 Entrega por revisar", {
          description: `${nombreEmpleado} entregó "${tarea.titulo}" para revisión.`,
          duration: 5000,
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
        (tarea?.estado === "Completada" || tarea?.estado === "Devuelta")
      ) {
        if (idEmpleado !== yo) return;

        const clave = `result-${idTarea}-${yo}`;
        if (notificacionesVistas.has(clave)) return;
        notificacionesVistas.add(clave);
        setTimeout(() => notificacionesVistas.delete(clave), 30000);

        const aprobada = tarea.estado === "Completada";
        const titulo = aprobada ? "✅ Tarea aprobada" : "️ Tarea devuelta";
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
          title: aprobada ? "TAREA APROBADA" : "TAREA DEVUELTA",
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
    [role, push],
  );

  useTareasSocket(manejar);
}
