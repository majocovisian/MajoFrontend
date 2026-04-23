"use client";

import { useEffect, useState } from "react";
import { AdminDashboard } from "../_components/adminDashboard";
import { EmpleadoDashboard } from "../_components/empleadoDashboard";

export default function DashboardPage() {
    const [userRole, setUserRole] = useState<string | null>(null);

    useEffect(() => {
        setUserRole(localStorage.getItem("userRole") || "employee");
    }, []);

    if (!userRole) return null;

    return (
        <>
            {userRole === "admin" ? (
                <AdminDashboard />
            ) : userRole === "supervisor" ? (
                <div>
                    <h1>Bienvenido al Panel de Supervisor</h1>
                </div>
            ) : (
                <EmpleadoDashboard />
            )}
        </>
    );
}