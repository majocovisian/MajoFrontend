import * as React from "react";
import { SupervisorComisionView } from "./SupervisorComisionView";
import type { UserRole } from "@/types/auth.types";

interface Props {
  role: UserRole;
  userId?: number;
}

export function AdminComisionView({ role, userId }: Props) {
  return <SupervisorComisionView role={role} userId={userId} />;
}