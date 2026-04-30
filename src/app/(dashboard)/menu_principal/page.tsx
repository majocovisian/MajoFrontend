"use client";

import { useEffect, useState } from "react";
import { AdminDashboard } from "@/app/(dashboard)/menu_principal/_components/adminDashboard";
import { EmpleadoDashboard } from "@/app/(dashboard)/menu_principal/_components/empleadoDashboard";

export default function DashboardPage() {
    const [userRole, setUserRole] = useState<string | null>(null);

    useEffect(() => {
        const role = localStorage.getItem("userRole");
        setUserRole(role);
    }, []);

    if (!userRole) return null;

    return (
        <>
            {userRole === "admin" ? (
                <AdminDashboard />
            ) : userRole === "supervisor" ? (
                <AdminDashboard />
            ) : (
                <EmpleadoDashboard />
            )}
        </>
    );
}