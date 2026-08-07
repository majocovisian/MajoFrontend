"use client";

import * as React from "react";
import { SupervisorComisionView } from "./SupervisorComisionView";
import type { UserRole } from "@/types/auth.types";

interface Props {
  role: UserRole;
  userId?: number;
}

// El admin reutiliza la vista del supervisor pasando role="admin".
// La diferencia se maneja dentro de SupervisorComisionView:
// - Admin llama a /api/comisiones/todas en vez de /api/comisiones/equipo
// - Admin ve todos los empleados, no solo los de un equipo
// - Ambos tienen columna Equipo y pueden editar ventas
export function AdminComisionView({ role, userId }: Props) {
  return <SupervisorComisionView role={role} userId={userId} />;
}
