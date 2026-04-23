"use client"
import * as React from "react"
import { SidebarAdmin } from "./sidebarAdmin"
import { SidebarEmpleado } from "./sidebarEmpleado"
import { SidebarSupervisor } from "./sidebarSupervisor"

export function SidebarMajo() {
  const [userRole, setUserRole] = React.useState<string | null>(null);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
    setUserRole(localStorage.getItem("userRole") || "employee");
  }, []);

  if (!isClient) {
    return null; // Avoid hydration mismatch
  }

  if (userRole === 'admin') {
    return <SidebarAdmin />;
  } else if (userRole === 'supervisor') {
    return <SidebarSupervisor />;
  } else {
    return <SidebarEmpleado />;
  }
}