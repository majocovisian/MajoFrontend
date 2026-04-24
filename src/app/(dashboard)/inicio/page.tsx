"use client";

import { useEffect, useState } from "react";
import { AdminDashboard } from '@/app/(dashboard)/inicio/_components/adminDashboard';
import { EmpleadoDashboard } from '@/app/(dashboard)/inicio/_components/empleadoDashboard';

export default function DashboardPage() {
    const [userRole, setUserRole] = useState<string | null>(null);

    useEffect(() => {
        // Obtenemos el rol (asegúrate de que el string coincida con lo que guardas en el login)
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