"use client";

import { useCallback, useEffect } from "react";
import { toast } from "sonner";
import { useNotifications } from "@/features/layout/context/NotificationsContext";
import { useTareasSocket } from "./useTareasSocket";

function notificarNavegador(titulo: string, cuerpo: string) {
  if (typeof window === "undefined") return;
  if (document.visibilityState === "visible") return; // solo con pestaña oculta
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(titulo, { body: cuerpo });
  }
}

export function useNotificacionTareas(userId?: string | number) {
  const { push } = useNotifications(); // conexión con la campana

  // Pide permiso una vez para notificaciones tipo WhatsApp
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
      if (!userId) return;
      const yo = String(userId);
      const idEmpleado = String(
        tarea?.asignadoA?.id ?? tarea?.idEmpleado ?? tarea?.id_empleado ?? "",
      );
      const idCreador = String(
        tarea?.asignadoPor?.id ?? tarea?.idCreador ?? tarea?.id_creador ?? "",
      );

      // Supervisor/admin
      if (action === "INSERT" && idEmpleado === yo) {
        toast.success("📋 Nueva tarea asignada", {
          description: `"${tarea.titulo}" · vence ${tarea.fechaVencimiento ?? "sin fecha"}`,
          duration: 6000,
        });
        push({
          id: Date.now(),
          kind: "tarea",
          title: "TAREA ASIGNADA",
          description: `Se registró una nueva tarea operativa para seguimiento: "${tarea.titulo}".`,
          read: false,
          createdAt: "AHORA",
          href: "/tareas",
        } as any);
        notificarNavegador("Nueva tarea asignada", tarea.titulo);
        return;
      }

      // Empleado entregó 
      if (action === "UPDATE" && tarea?.estado === "En Revisión" && idCreador === yo) {
        toast.info("📨 Entrega por revisar", {
          description: `${tarea?.asignadoA?.nombre ?? "Un empleado"} entregó "${tarea.titulo}".`,
          duration: 6000,
        });
        push({
          id: Date.now(),
          kind: "tarea",
          title: "ENTREGA POR REVISAR",
          description: `"${tarea.titulo}" espera tu revisión.`,
          read: false,
          createdAt: "AHORA",
          href: `/tareas?bandeja=${idEmpleado}`,   // 👈 antes: "/tareas"
        } as any);
        notificarNavegador("Entrega por revisar", tarea.titulo);
        return;
      }

      // Aprobada/devuelta 
      if (
        action === "UPDATE" &&
        (tarea?.estado === "Completada" || tarea?.estado === "Devuelta") &&
        idEmpleado === yo
      ) {
        const aprobada = tarea.estado === "Completada";
        if (aprobada) {
          toast.success("✅ Tu tarea fue aprobada", {
            description: `"${tarea.titulo}"`,
            duration: 6000,
          });
        } else {
          toast.warning("↩️ Tu tarea fue devuelta", {
            description: `"${tarea.titulo}" tiene observaciones.`,
            duration: 6000,
          });
        }
        push({
          id: Date.now(),
          kind: "tarea",
          title: aprobada ? "TAREA APROBADA" : "TAREA DEVUELTA",
          description: `"${tarea.titulo}" ${aprobada ? "fue aprobada." : "tiene observaciones pendientes."
            }`,
          read: false,
          createdAt: "AHORA",
          href: "/tareas",
        } as any);
        notificarNavegador(aprobada ? "Tarea aprobada" : "Tarea devuelta", tarea.titulo);
      }
    },
    [userId, push],
  );

  useTareasSocket(manejar);
}