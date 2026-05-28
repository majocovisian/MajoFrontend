"use client";

import { AdminEquipos } from "./AdminEquipos";

export function SupervisorEquipos() {
  return <AdminEquipos canManage={false} />;
}
