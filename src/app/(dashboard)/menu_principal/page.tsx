import { AdminDashboard } from '@/app/(dashboard)/menu_principal/_components/adminDashboard';
import { EmpleadoDashboard } from '@/app/(dashboard)/menu_principal/_components/empleadoDashboard';

export default function DashboardPage() {
    // Aquí obtendrías el rol de tu sesión o base de datos
    // Ejemplo ficticio:
    const userRole = "admin";

    return (
        <>
            {userRole === "admin" ? (
                <AdminDashboard />
            ) : (
                <EmpleadoDashboard />
            )}
        </>
    );
}