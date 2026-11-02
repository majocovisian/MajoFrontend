"use client";

import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { useNotifications } from "@/features/layout/context/NotificationsContext";
import { useJustificacionesSocket } from "./useJustificacionesSocket";
import type { JustificacionNotificationPayload } from "@/types/justificacion.types";

function notificarNavegador(titulo: string, descripcion: string) {
  if (typeof window === "undefined") return;
  if (document.visibilityState === "visible") return;
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(titulo, { body: descripcion });
  }
}

export function useNotificacionJustificaciones(userId?: string | number) {
  const { push } = useNotifications();
  const userIdRef = useRef(userId);

  useEffect(() => {
    userIdRef.current = userId;
  }, [userId]);

  const manejarNotificacion = useCallback(
    ({ tipo, destinatarioId, justificacion }: JustificacionNotificationPayload) => {
      if (!userIdRef.current || String(destinatarioId) !== String(userIdRef.current)) {
        return;
      }

      const nombreEmpleado = justificacion?.id_empleado
        ? `del empleado ${justificacion.id_empleado}`
        : "del empleado";
      const tituloJustificacion =
        justificacion?.tipo_justificacion || "justificación";
      const configuracion = {
        subida: {
          titulo: "Han subido una justificación",
          descripcion: `Se registró una ${tituloJustificacion} ${nombreEmpleado} para revisión.`,
          toast: "info" as const,
          panel: "JUSTIFICACIÓN SUBIDA",
        },
        aprobada: {
          titulo: "Han aprobado su justificación",
          descripcion: `La ${tituloJustificacion} ${nombreEmpleado} fue aprobada por administración.`,
          toast: "success" as const,
          panel: "JUSTIFICACIÓN APROBADA",
        },
        rechazada: {
          titulo: "Han desaprobado su justificación",
          descripcion: `La ${tituloJustificacion} ${nombreEmpleado} fue desaprobada.`,
          toast: "warning" as const,
          panel: "JUSTIFICACIÓN DESAPROBADA",
        },
      }[tipo];

      if (configuracion.toast === "success") {
        toast.success(configuracion.titulo, { description: configuracion.descripcion, duration: 6000 });
      } else if (configuracion.toast === "warning") {
        toast.warning(configuracion.titulo, { description: configuracion.descripcion, duration: 6000 });
      } else {
        toast.info(configuracion.titulo, { description: configuracion.descripcion, duration: 6000 });
      }

      push({
        id: Date.now(),
        kind: "sistema",
        priority: "media",
        title: configuracion.panel,
        description: configuracion.descripcion,
        read: false,
        createdAt: "AHORA",
        href: "/justificaciones",
      });
      notificarNavegador(configuracion.titulo, configuracion.descripcion);
    },
    [push],
  );

  useJustificacionesSocket(() => undefined, manejarNotificacion);
}
