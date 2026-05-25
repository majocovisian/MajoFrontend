"use client";

import { useState } from "react";
import { AdminDashboard } from "@/features/dashboard/components/AdminDashboard";
import { ControlAsistencia } from "@/features/dashboard/components/ControlAsistencia";

export default function DashboardPage() {
    const [userRole] = useState<string | null>(() =>
        typeof window !== "undefined" ? localStorage.getItem("userRole") : null
    );

    if (!userRole) return null;

    return (
        <>
            {userRole === "admin" ? (
                <AdminDashboard />
            ) : (
                <ControlAsistencia />
            )}
        </>
    );
}