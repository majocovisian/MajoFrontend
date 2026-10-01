"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useNotifications } from "@/features/layout/context/NotificationsContext";
import { getSocketFacturas } from "@/lib/socket";

interface FacturaEvento {
  action: "SUBIDA" | "REEMPLAZADA" | "ELIMINADA";
  idEmpleado: string;
  periodo?: string;
  message?: string;
}

/** Notifica al empleado (panel + toast) cuando administración sube o reemplaza su factura. */
export function useNotificacionFacturas(userId?: string | number | null) {
  const { push } = useNotifications();
  const pushRef = useRef(push);
  pushRef.current = push;

  useEffect(() => {
    if (!userId) return;
    const socket = getSocketFacturas();
    if (!socket) return;

    const onFactura = (data: FacturaEvento) => {
      if (String(data.idEmpleado) !== String(userId)) return;
      if (data.action === "ELIMINADA") return;

      const titulo =
        data.action === "REEMPLAZADA" ? "FACTURA REEMPLAZADA" : "FACTURA SUBIDA";
      const descripcion =
        data.message ??
        `Administración subió tu factura${data.periodo ? ` de ${data.periodo}` : ""}.`;

      toast.info(titulo, { description: descripcion, duration: 6000 });
      pushRef.current({
        id: Date.now(),
        kind: "sistema",
        priority: "media",
        title: titulo,
        description: descripcion,
        read: false,
        createdAt: "AHORA",
        href: "/facturas",
      });
    };

    socket.on("factura_actualizada", onFactura);
    return () => {
      socket.off("factura_actualizada", onFactura);
    };
  }, [userId]);
}
