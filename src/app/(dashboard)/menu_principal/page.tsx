"use client";

import { AdminDashboard } from "@/features/dashboard/components/AdminDashboard";
import { ControlAsistencia } from "@/features/dashboard/components/ControlAsistencia";
import { useClientRole } from "@/features/layout/hooks/useClientRole";

function DashboardLoading() {
    return (
        <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-slate-100 font-inter dark:bg-[#0b0f19]">
            <div className="rounded-md border border-slate-200 bg-white px-6 py-5 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#0061bd] border-t-transparent" />
                <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-300">
                    Cargando panel
                </p>
            </div>
        </div>
    );
}

export default function DashboardPage() {
    const userRole = useClientRole();

    if (!userRole) return <DashboardLoading />;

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
